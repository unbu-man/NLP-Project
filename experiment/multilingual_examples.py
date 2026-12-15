"""Run from the repository root with the tokenizer_study dependencies.

python experiment/multilingual_examples.py > results/multilingual_examples.json
Pass --tokenizer PATH to use a local copy of the pinned tokenizer.
"""
import argparse
import json
from pathlib import Path
from tokenizer_study import (MODEL, REVISION, TOKENIZER_SHA256, Tokenizer,
                             hf_hub_download, check_sha256)

# Author-written teaching examples. The boundary before the place name must
# coincide with a vocabulary boundary in each complete sentence.
EXAMPLES = [
    ("English", "I love", " Cambodia", "school"),
    ("Khmer", "ខ្ញុំស្រឡាញ់", "កម្ពុជា", "សាលា"),
    ("Thai", "ฉันรัก", "กัมพูชา", "โรงเรียน"),
    ("Vietnamese", "Tôi yêu", " Campuchia", "trường học"),
]


def collect(path):
    check_sha256(path.read_bytes(), TOKENIZER_SHA256, str(path))
    tok = Tokenizer.from_file(str(path))

    def encode(text):
        e = tok.encode(text, add_special_tokens=False)
        assert tok.decode(e.ids, skip_special_tokens=False) == text
        return dict(text=text, ids=e.ids, pieces=e.tokens)

    examples = []
    for language, prefix, place, word in EXAMPLES:
        sentence = encode(prefix + place)
        p = encode(prefix)["ids"]
        assert sentence["ids"][:len(p)] == p
        assert tok.decode(sentence["ids"][len(p):]) == place
        examples.append(dict(language=language, prefix=prefix, place=place,
                             cut=len(p), sentence=sentence, word=encode(word)))
    return dict(model=MODEL, revision=REVISION, sha256=TOKENIZER_SHA256,
                add_special_tokens=False, examples=examples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tokenizer", type=Path)
    args = parser.parse_args()
    source = args.tokenizer or Path(hf_hub_download(MODEL, "tokenizer.json", revision=REVISION))
    print(json.dumps(collect(source), ensure_ascii=False, indent=2))
