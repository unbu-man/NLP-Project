"""Two independent tokenizer experiments with SeaLLM-7B-v2.5.
pip install tokenizers==0.22.2
python experiment/khmer_bpe_lab.py INPUT_DIRECTORY results/khmer_merge_test.json > results/khmer_bpe_lab.json
Use tokenizer.json from SeaLLMs/SeaLLM-7B-v2.5 revision a961daf713dcb31e3253ebe40d43ea5fb7a84099
and udhr_khm.xml from the mirror in tokenizer_study.py. Rule source for the UDHR run:
experiment/khmer_merge_test.py, trained on articles 1-20 only. No model weights used.
"""
import hashlib, json, sys, unicodedata, re
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET
from tokenizers import Tokenizer, __version__

directory=Path(sys.argv[1])
base=(directory/'tokenizer.json').read_bytes()
xml=(directory/'udhr_khm.xml').read_bytes()
assert hashlib.sha256(base).hexdigest()=='d0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243'
assert hashlib.sha256(xml).hexdigest()=='531f9ebac469e2284cfc4c8b484a59149055d3a6f4e55b7b481e47d7b8492404'
articles=[]
for a in ET.fromstring(xml).findall('{*}article'):
    assert int(a.attrib['number'])==len(articles)+1
    paras=[''.join(p.itertext()) for p in a.findall('.//{*}para')]
    articles.append(unicodedata.normalize('NFC','\n'.join(re.sub(r'[ \t\r\n]+',' ',p.strip()) for p in paras)))
assert len(articles)==30
word='ខ្ញុំ'
train=[word,'ខ្ញុំរៀន','សៀវភៅខ្ញុំ']
test='ខ្ញុំស្រឡាញ់ NLP'
trial=json.loads(Path(sys.argv[2]).read_text())
def append(model,pair):
    name=''.join(pair)
    assert name not in model['vocab'] and all(x in model['vocab'] for x in pair)
    idx=len(model['vocab'])
    model['vocab'][name]=idx
    model['merges'].append(' '.join(pair))
    return idx

def check(t,text):
    e=t.encode(text,add_special_tokens=False)
    assert t.decode(e.ids,skip_special_tokens=False)==text
    return e

def build(raw):
    return Tokenizer.from_str(json.dumps(raw,ensure_ascii=False))

def totals(t):
    counts=[len(check(t,s).ids) for s in articles]
    return dict(train=sum(counts[:20]),test=sum(counts[20:]),total=sum(counts))

raw=json.loads(base)
target=[]
step={}
for k in range(5):
    t=build(raw)
    e=check(t,word)
    x=check(t,test)
    target.append(dict(k=k,**step,pieces=e.tokens,ids=e.ids,sentence=x.tokens,
                       sentence_ids=x.ids,english=check(t,'I').ids,udhr=totals(t)))
    if k==4:
        break
    counts=Counter()
    for s in train:
        pieces=check(t,s).tokens
        counts.update(zip(pieces,pieces[1:]))
    # Counter breaks ties by first occurrence in the ordered training examples.
    pair,freq=counts.most_common(1)[0]
    step=dict(pair=pair,frequency=freq,ties=sum(v==freq for v in counts.values()),
              new_id=append(raw['model'],pair))
assert len(target[-1]['ids'])==1
del raw
raw=json.loads(base)
bench=[]
for i in range(129):
    if i in [0,16,64,128]:
        t=build(raw)
        totals_now=totals(t)
        prev=next(row for row in trial['history'] if row['merges']==i)
        assert totals_now['test']==prev['test'] and totals_now['train']==prev['train']
        bench.append(dict(k=i,**totals_now,word=check(t,word).tokens,sentence=check(t,test).tokens))
    if i<128:
        append(raw['model'],trial['rules'][i]['pair'])
print(json.dumps(dict(tokenizers=__version__,train=train,example=test,
  targeted=target,udhr_only=bench,round_trip=True,model_weights_updated=False),
  ensure_ascii=False,indent=2))
