"""Reproduce the Khmer first-block walkthrough (Python 3, numpy and tokenizers).
Download tokenizer.json and model-00001-of-00004.safetensors from
https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/tree/a961daf713dcb31e3253ebe40d43ea5fb7a84099
and run python experiment/khmer_first_block.py PATH_TO_FILES > khmer_first_block.json

Reference equations: transformers v4.40.0, models/gemma/modeling_gemma.py.
Standalone words without BOS/EOS. BF16 checkpoint values promoted to float32.
Only decoder block 1 runs. The trace stores small slices of full-sized computations.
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
WORDS = ["ខ្ញុំ", "ខ្មែរ", "សាលា", "ភាសា", "កម្ពុជា", "សួស្តី", "មាន", "ខ្លា"]
assert hashlib.sha256(TOK.read_bytes()).hexdigest() == "d0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243"
tok = Tokenizer.from_file(str(TOK))
with MODEL.open("rb") as f:
    size = int.from_bytes(f.read(8), "little")
    header = json.loads(f.read(size))


def read(name, ids=None):
    entry = header["model." + name]
    assert entry["dtype"] == "BF16"
    a = np.memmap(MODEL, dtype="<u2", mode="r", shape=tuple(entry["shape"]),
                  offset=8 + size + entry["data_offsets"][0])
    if ids is not None:
        a = a[ids]
    return (a.astype(np.uint32) << 16).view(np.float32)


def layer(name):
    return read("layers.0." + name + ".weight")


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
U, rms, gain = norm(X, "input_layernorm")
q, k, v = [(U @ layer("self_attn." + n + "_proj").T).reshape(-1,16,256)
           for n in "qkv"]
query_rows = layer("self_attn.q_proj")[[0, 256]]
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
        assert np.isclose(out[-1,h,0], alpha[h,-1] @ v[sl,h,0], atol=1e-5)
    start += n

O = layer("self_attn.o_proj")
Y = joined @ O.T
terms = (joined * O[0]).reshape(-1,16,256).sum(-1)
assert np.allclose(Y[:,0], terms.sum(-1), atol=1e-4)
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
print(json.dumps(traces, ensure_ascii=False, indent=2))
