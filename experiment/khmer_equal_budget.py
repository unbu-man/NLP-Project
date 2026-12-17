"""Compare two 128-rule extensions and verify decoded text.
Run python experiment/khmer_equal_budget.py INPUT_DIRECTORY > results/khmer_equal_budget.json
Use tokenizer.json and udhr_khm.xml from the inputs documented in khmer_bpe_lab.py
with tokenizers==0.22.2. This experiment changes only a temporary tokenizer.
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


km=re.compile(r'[\u1780-\u17ff\u19e0-\u19ff]+')
def learn(raw, texts, limit):
    tok=build(raw)
    rows=[check(tok,s).tokens for s in texts]
    rules=[]
    for step in range(limit):
        counts=Counter((a,b) for row in rows for a,b in zip(row,row[1:])
                       if km.fullmatch(a) and km.fullmatch(b)
                       and a+b not in raw['model']['vocab'])
        (a,b),freq=counts.most_common(1)[0]
        new_id=append(raw['model'],(a,b))
        rules.append([a,b,freq,new_id])
        for k,row in enumerate(rows):
            out=[]
            i=0
            while i<len(row):
                if row[i:i+2]==[a,b]:
                    out.append(a+b)
                    i+=2
                else:
                    out.append(row[i])
                    i+=1
            rows[k]=out
    return rules

def report(raw):
    tok=build(raw)
    lens=[len(check(tok,s).ids) for s in articles]
    return dict(size=tok.get_vocab_size(),word=check(tok,word).tokens,
                sentence=check(tok,test).tokens,train=sum(lens[:20]),
                held_out=sum(lens[20:]),per_article=lens,round_trip=True)

raw=json.loads(base)
original=report(raw)
udhr_rules=learn(raw,articles[:20],128)
udhr=report(raw)
raw=json.loads(base)
priority=learn(raw,train,4)
rest=learn(raw,articles[:20],124)
mixed=report(raw)
assert original['held_out']==3793 and udhr['held_out']==2218
assert mixed['size']==udhr['size']==256128
print(json.dumps(dict(tokenizers=__version__,target=word,sentence=test,examples=train,
      original=original,udhr=udhr,mixed=mixed,udhr_rules=udhr_rules,mixed_rules=priority+rest),
      ensure_ascii=False,indent=2))
