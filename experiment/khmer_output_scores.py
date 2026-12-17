"""Run the 28 SeaLLM-7B-v2.5 blocks and final RMSNorm, score next-token distributions and demonstrate SGD.

Install numpy and tokenizers. Download tokenizer.json and all four model shards from
https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/tree/a961daf713dcb31e3253ebe40d43ea5fb7a84099
and run python experiment/khmer_output_scores.py PATH_TO_FILES > khmer_output_scores.json
Implements Gemma from Transformers v4.40.0 with BF16 weights promoted to float32.
Each input is an independent sequence, no BOS, EOS, chat template or padding.
Arrays in the code use rows for tokens. Slide formulas transpose these for columns.
Small rounding differences are expected across BLAS implementations.
The first sentence alone is used for an experimental one-step output correction.
Each learning rate starts at zero correction. Only in-sample loss is measured.
No SeaLLM model files are modified. For fast replay from previously saved activations,
project() can also use an array of normalized final vectors and chunks of E.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from tokenizers import Tokenizer

ROOT = Path(sys.argv[1])
TOK = ROOT / "tokenizer.json"
MODEL = ROOT / "model-00001-of-00004.safetensors"
WORDS = ["ខ្ញុំស្រឡាញ់ NLP", " NLP", "ខ្ញុំ", "ខ្ញុំរៀនភាសាខ្មែរ", "ខ្មែរ", "សាលា", "ភាសា", "កម្ពុជា", "សួស្តី", "មាន", "ខ្លា"]
assert hashlib.sha256(TOK.read_bytes()).hexdigest() == "d0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243"
tok = Tokenizer.from_file(str(TOK))
files = {}
for shard in sorted(ROOT.glob('model-*-of-00004.safetensors')):
    with shard.open('rb') as f:
        size = int.from_bytes(f.read(8), 'little')
        for name,entry in json.loads(f.read(size)).items():
            if name.startswith('model.'):
                assert entry['dtype'] == 'BF16'
                files[name] = (shard,8+size+entry['data_offsets'][0],tuple(entry['shape']))


def read(name, ids=None):
    shard,offset,shape = files["model."+name]
    a = np.memmap(shard,dtype='<u2',mode='r',shape=shape,offset=offset)
    if ids is not None:
        a = a[ids]
    return (a.astype(np.uint32) << 16).view(np.float32)


def layer(name):
    return read(f"layers.{block}." + name + ".weight")


def norm(x, name):
    rms = np.sqrt(np.mean(x*x, axis=-1, keepdims=True) + 1e-6)
    gain = 1 + layer(name)
    return x / rms * gain, rms, gain


def sample(a):
    return np.round(np.array(a, dtype=float), 9).tolist()


tokens = [tok.encode(w, add_special_tokens=False) for w in WORDS]
assert all(tok.decode(t.ids) == w for w, t in zip(WORDS, tokens))
ids = [i for t in tokens for i in t.ids]
E = read("embed_tokens.weight", ids)
X = E * np.float32(np.sqrt(3072))
for block in range(28):
    U, rms, gain = norm(X, "input_layernorm")
    q, k, v = [(U @ layer("self_attn." + n + "_proj").T).reshape(-1,16,256)
               for n in "qkv"]
    query_rows = layer("self_attn.q_proj")[[0, 256]] if block == 0 else np.zeros((2,3072))
    freq = 10000 ** (-np.arange(0, 256, 2, dtype=np.float32) / 256)
    positions = np.concatenate([np.arange(len(t.ids), dtype=np.float32) for t in tokens])
    angles = positions[:, None, None] * np.tile(freq, 2)


    def rotate(a):
        return a*np.cos(angles) + np.concatenate([-a[:,:,128:], a[:,:,:128]], axis=2)*np.sin(angles)


    Q, K = rotate(q), rotate(k)
    joined = np.empty((len(ids),4096), dtype=np.float32)
    traces = {}
    start = 0
    for word, enc in zip(WORDS, tokens):
        n = len(enc.ids)
        sl = slice(start, start+n)
        # Rows here are query positions. A word cannot see other words in the batch.
        scores = np.einsum("thd,ihd->hti", Q[sl], K[sl]) / 16
        masked = np.where(np.tri(n, dtype=bool), scores, -np.inf)
        exp = np.exp(masked - np.max(masked, axis=-1, keepdims=True))
        alpha = exp / exp.sum(axis=-1, keepdims=True)
        out = np.einsum("hti,ihd->thd", alpha, v[sl])
        assert np.allclose(alpha.sum(-1), 1.0) and np.allclose(out[0], v[start])
        joined[sl] = out.reshape(n,4096)
        t = start+n-1
        traces[word] = dict(ids=enc.ids, pieces=enc.tokens, E=sample(E[sl,:3]), X=sample(X[sl,:3]),
            rms=sample(rms[t,0]), gain=sample(gain[:3]), U=sample(U[t,:3]),
            qFirst=sample(query_rows[:,0]*U[t,0]), qRest=sample(query_rows[:,1:] @ U[t,1:]),
            q=sample(q[t,:2,[0,128]].T), k=sample(k[t,:2,[0,128]].T),
            Q=sample(Q[t,:2,[0,128]].T), K=sample(K[t,:2,[0,128]].T),
            v=sample(v[sl,:2,0].T), v129=sample(v[t,:2,128]), scores=sample(scores[:2,-1]), alpha=sample(alpha[:2,-1]),
            heads=sample(out[-1,:,:2]), index=t)
        for h in range(2):
            assert np.isclose(traces[word]["q"][h][0], q[t,h,0])
            assert np.isclose(out[-1,h,0], alpha[h,-1] @ v[sl,h,0], atol=2e-4)
        start += n

    O = layer("self_attn.o_proj")
    Y = joined @ O.T
    terms = (joined * O[0]).reshape(-1,16,256).sum(-1)
    assert np.allclose(Y[:,0], terms.sum(-1), atol=2e-3, rtol=2e-4)
    R = X + Y
    B, _, _ = norm(R, "post_attention_layernorm")
    gate = B @ layer("mlp.gate_proj").T
    up = B @ layer("mlp.up_proj").T
    gelu = 0.5 * gate * (1 + np.tanh(np.float32(np.sqrt(2/np.pi)) * (gate + 0.044715 * gate**3)))
    mid = gelu * up
    Z = mid @ layer("mlp.down_proj").T
    H = R + Z
    assert np.isfinite(H).all()
    for entry in traces.values():
        t = entry.pop("index")
        entry.update(terms=sample(terms[t]), Y=sample(Y[t,:3]), R=sample(R[t,:3]),
                     B=sample(B[t,:3]), gate=sample(gate[t,:3]), up=sample(up[t,:3]),
                     gelu=sample(gelu[t,:3]), mid=sample(mid[t,:3]), Z=sample(Z[t,:3]), H=sample(H[t,:3]))

    if block == 0:
        result = traces
        for item in result.values():
            item['states'] = []
    for word,t in zip(WORDS,np.cumsum([len(e.ids) for e in tokens])-1):
        result[word]['states'].append(sample(H[t,:3]))
    X = H
    print("Block",block+1,file=sys.stderr,flush=True)

gain = 1 + read("norm.weight")
denom = np.sqrt(np.mean(X*X, axis=-1, keepdims=True)+1e-6)
final = X/denom*gain
for word,t in zip(WORDS,np.cumsum([len(e.ids) for e in tokens])-1):
    result[word].update(final=sample(final[t,:3]),final_gain=sample(gain[:3]),final_rms=sample(denom[t,0]))
# Tied vocabulary projection. Use the final state of every prefix.
def project(read_rows, final, tokens, words, tok):
    logits=np.empty((len(final),256000),dtype=np.float32)
    for start in range(0,256000,8192):
        stop=min(start+8192,256000)
        rows=read_rows(start,stop)
        logits[:,start:stop]=final @ rows.T
        for token in {i for t in tokens for i in t.ids if start<=i<stop}:
            assert np.isfinite(rows[token-start]).all()
    scores=logits.astype(float)
    maximum=scores.max(1)
    mass=np.exp(scores-maximum[:,None]).sum(1)
    p=np.exp(scores-maximum[:,None])/mass[:,None]
    np.testing.assert_allclose(p.sum(axis=1),1.0)
    out={}
    first=0
    for word,t in zip(words,tokens):
        last=first+len(t.ids)-1
        order=np.argsort(-scores[last],kind='stable')[:5]
        top=[[int(i),tok.id_to_token(int(i)),float(scores[last,i]),float(p[last,i])] for i in order]
        # A causal mask lets us score each next token in a single forward pass.
        targets=[]
        for offset,i in enumerate(t.ids[1:]):
            j=first+offset
            targets.append([i,float(scores[j,i]),float(p[j,i]),float(-np.log(p[j,i]))])
        out[word]=dict(top=top,denom=float(mass[last]),targets=targets)
        first=last+1
    # One full-batch SGD step on a separate, initially zero output correction D.
    # Keep the base model frozen. Use all observed next-token targets of sentence 1.
    y=np.array(tokens[0].ids[1:])
    L=len(y)
    F=final[:L].astype(float)
    indices=np.arange(L)
    err=p[:L].copy()
    err[indices,y]-=1
    grad=err/L
    # S'=F(E+D)^T, D=-eta * grad^T F. Cache F F^T to avoid a 3 GB matrix.
    update=(F@F.T)@grad
    rows=[]
    for eta in (0.,0.0001,0.0005,0.001):
        s=scores[:L]-eta*update
        s-=s.max(axis=1,keepdims=True)
        q=np.exp(s)
        q/=q.sum(axis=1,keepdims=True)
        losses=-np.log(q[indices,y])
        assert np.isfinite(losses).all()
        delta=-eta*(grad[:,y[-1]]@F)
        np.testing.assert_allclose(F@delta,-eta*update[:,y[-1]],atol=1e-7)
        rows.append(dict(lr=eta,mean_nll=float(losses.mean()),p_last=float(q[-1,y[-1]]),
                         gradient=float(grad[:,y[-1]]@F[:,0]),delta=float(delta[0])))
    out['_sgd']=rows
    return out


def comparison(tok):
    rows=[]
    for lang,w in [('Khmer','ខ្ញុំស្រឡាញ់ NLP'),('English','I love NLP'),('Vietnamese','Tôi yêu NLP'),('Thai','ฉันรัก NLP'),('Indonesian','Saya suka NLP')]:
        t=tok.encode(w,add_special_tokens=False)
        assert tok.decode(t.ids)==w
        rows.append([lang,w,t.tokens,t.ids])
    return rows


def chunk(start,stop):
    return read("embed_tokens.weight",slice(start,stop))
data=project(chunk,final,tokens,WORDS,tok)
data['_languages']=comparison(tok)
print(json.dumps(data,ensure_ascii=False,indent=2))
