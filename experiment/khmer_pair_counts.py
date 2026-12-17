"""Reproduce the counts used in the BPE slides from the repository root.

python -m pip install tokenizers==0.22.2
python experiment/khmer_pair_counts.py INPUTS results/khmer_merge_test.json > counts.json
INPUTS contains tokenizer.json and udhr_khm.xml (same files as khmer_bpe_lab.py).
The browser replays the transitions from the encoded rows and checks each one.
"""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from unicodedata import normalize
from xml.etree import ElementTree
from tokenizers import Tokenizer

root = Path(sys.argv[1])
reference = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
token_bytes = (root / "tokenizer.json").read_bytes()
article_bytes = (root / "udhr_khm.xml").read_bytes()
assert sha256(token_bytes).hexdigest() == "d0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243"
assert sha256(article_bytes).hexdigest() == "531f9ebac469e2284cfc4c8b484a59149055d3a6f4e55b7b481e47d7b8492404"
tok = Tokenizer.from_str(token_bytes.decode())
articles = []
for node in ElementTree.fromstring(article_bytes).findall("{*}article"):
    assert int(node.attrib["number"]) == len(articles) + 1
    paras = ["".join(p.itertext()).strip() for p in node.findall(".//{*}para")]
    articles.append(normalize("NFC", "\n".join(re.sub(r"[ \t\r\n]+", " ", p) for p in paras)))
assert len(articles) == 30

# Keep one sentinel per non-Khmer token. It counts toward length and prevents
# a merge across two Khmer spans. No pair can cross an article boundary.
khmer = re.compile(r"[\u1780-\u17ff\u19e0-\u19ff]+")
vocab = sorted(s for s in tok.get_vocab() if khmer.fullmatch(s))
symbols = [""] + vocab
index = {s:i for i,s in enumerate(symbols)}
initial = [[index.get(p,0) for p in tok.encode(a,add_special_tokens=False).tokens] for a in articles]
rows = [[symbols[i] for i in row] for row in initial]
known = set(vocab)
def merge(row, a, b):
    i, result = 0, []
    while i < len(row):
        if row[i] == a and i+1 < len(row) and row[i+1] == b:
            result.append(a+b)
            i += 2
        else:
            result.append(row[i])
            i += 1
    return result

def totals():
    return [sum(map(len,rows[:20])),sum(map(len,rows[20:]))]

history = [totals()]
assert len(reference["rules"]) == 128
for rule in reference["rules"]:
    c = Counter((a,b) for r in rows[:20] for a,b in zip(r,r[1:]) if a and b and a+b not in known)
    (a,b), freq = c.most_common(1)[0]
    assert rule["pair"] == [a,b] and rule["training_occurrences"] == freq
    known.add(a+b)
    rows = [merge(r,a,b) for r in rows]
    history.append(totals())
for saved in reference["history"]:
    assert history[saved["merges"]] == [saved["train"],saved["test"]]
word = "ខ្ញុំ"
small = [tok.encode(s,add_special_tokens=False).tokens for s in [word,word+"រៀន","សៀវភៅ"+word]]
print(json.dumps(dict(symbols=symbols,initial=initial,history=history,small=small,
                      occurrences=[s.count(word) for s in articles],rules=reference["rules"]),
                 ensure_ascii=False,separators=(",",":")))
