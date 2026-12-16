"""Run python experiment/khmer_pronoun.py from the repo root.
Install tokenizers, regex and huggingface_hub. Optionally pass --inputs DIR
with tokenizer.json and udhr_khm.xml. No model weights are read or changed.
"""
import argparse
import json
from pathlib import Path
import unicodedata

from tokenizers import AddedToken, Tokenizer
from tokenizer_study import (MODEL, REVISION, TOKENIZER_SHA256, check_sha256,
                             get_article_bodies, hf_hub_download)


def run(inputs=None):
    path = (inputs / "tokenizer.json" if inputs else
            Path(hf_hub_download(MODEL, "tokenizer.json", revision=REVISION)))
    check_sha256(path.read_bytes(), TOKENIZER_SHA256, "tokenizer")
    tok = Tokenizer.from_file(str(path))
    examples = ["I", "ខ្ញុំ", "I love Cambodia", "ខ្ញុំស្រឡាញ់កម្ពុជា", "ខ្ញុំរៀន", "សៀវភៅខ្ញុំ"]
    articles = [unicodedata.normalize("NFC", s) for s in get_article_bodies("khm", inputs)]

    def encode(text):
        out = tok.encode(text, add_special_tokens=False)
        if tok.decode(out.ids, skip_special_tokens=False) != text:
            raise ValueError("Round trip failed")
        return {"ids": out.ids, "pieces": out.tokens}

    def measure():
        return {"size": tok.get_vocab_size(),
                "examples": {s: encode(s) for s in examples},
                "articles": sum(len(encode(s)["ids"]) for s in articles)}

    before = measure()
    # Match the exact sequence even next to other characters in unspaced text.
    if tok.add_tokens([AddedToken("ខ្ញុំ", normalized=False, single_word=False)]) != 1:
        raise ValueError("Expected one new entry")
    after = measure()
    return dict(model=MODEL, revision=REVISION, sha256=TOKENIZER_SHA256,
                before=before, after=after, round_trip=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", type=Path)
    print(json.dumps(run(parser.parse_args().inputs), ensure_ascii=False, indent=2))
