"""Run python measure.py FOLDER containing tokenizer.json and the first model shard.
Use tokenizers==0.22.2 and SeaLLMs/SeaLLM-7B-v2.5 at a961daf713dcb31e3253ebe40d43ea5fb7a84099.
Only reads the tokenizer and the first three entries in one projection row.
"""
import hashlib, sys, json, struct
from pathlib import Path
from tokenizers import Tokenizer
root=Path(sys.argv[1])
source=root/'tokenizer.json'
assert hashlib.sha256(source.read_bytes()).hexdigest()=='d0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243'
t=Tokenizer.from_file(str(source))
sentence='ខ្ញុំស្រឡាញ់ NLP'
rows=[]
for prefix in ['សូមជួយបកប្រែប្រយោគខាងក្រោមនេះទៅជាភាសាអង់គ្លេស៖ ', 'បកប្រែជាអង់គ្លេស៖ ', '']:
    word=prefix+sentence
    e=t.encode(word,add_special_tokens=False)
    assert t.decode(e.ids)==word
    rows.append(dict(text=word,ids=e.ids,pieces=e.tokens,n=len(e.ids)))
assert all(row['ids'][-rows[-1]['n']:]==rows[-1]['ids'] for row in rows)
with (root/'model-00001-of-00004.safetensors').open('rb') as f:
    length=int.from_bytes(f.read(8),'little')
    w=json.loads(f.read(length))['model.layers.0.mlp.down_proj.weight']
    assert w['dtype']=='BF16' and w['shape']==[3072,24576]
    f.seek(length+8+w['data_offsets'][0])
    first=[struct.unpack('<f',b'\x00\x00'+f.read(2))[0] for _ in range(3)]
print(json.dumps(dict(prompts=rows,first_row_start=first),ensure_ascii=False))
