"""Test extra Khmer merges without loading or changing any model weights.

From the repository root, install tokenizers, huggingface_hub and regex.
Run python experiment/khmer_merge_test.py > results/khmer_merge_test.json
Pass --inputs DIR to use cached tokenizer.json and udhr_khm.xml.
"""
import argparse
import json
import unicodedata
from collections import Counter
from pathlib import Path
import regex
from tokenizer_study import (MODEL, REVISION, TOKENIZER_SHA256, Tokenizer,
                             check_sha256, get_article_bodies, hf_hub_download)

KHMER = regex.compile(r"\p{Script=Khmer}+")
BUDGETS = (0, 16, 64, 128)


def merge(row, pair):
    result = []
    i = 0
    while i < len(row):
        if tuple(row[i:i+2]) == pair:
            result.append("".join(pair))
            i += 2
        else:
            result.append(row[i])
            i += 1
    return result


def run(inputs=None):
    path = (inputs / "tokenizer.json" if inputs else
            Path(hf_hub_download(MODEL, "tokenizer.json", revision=REVISION)))
    check_sha256(path.read_bytes(), TOKENIZER_SHA256, "tokenizer")
    tok = Tokenizer.from_file(str(path))
    vocab = tok.get_vocab()
    examples = {}
    for word in ("Where is ITC?", "ខ្ញុំ", "ខ្មែរ", "ក"):
        encoded = tok.encode(word, add_special_tokens=False)
        examples[word] = dict(ids=encoded.ids, pieces=encoded.tokens)
    texts = [unicodedata.normalize("NFC", s) for s in get_article_bodies("khm", inputs)]
    rows = [tok.encode(s, add_special_tokens=False).tokens for s in texts]
    base = [len(r) for r in rows]
    # Only articles 1–20 determine the merge rules. Never merge across articles.
    rules, history = [], []
    expanded = {}
    def expand(piece):
        if piece in expanded:
            a, b = expanded[piece]
            return expand(a) + expand(b)
        return [vocab[piece]]

    for k in range(max(BUDGETS)+1):
        if k in BUDGETS:
            for r, s in zip(rows, texts):
                ids = [i for p in r for i in expand(p)]
                if tok.decode(ids, skip_special_tokens=False) != s:
                    raise ValueError("Lossy merge")
            counts = [len(r) for r in rows]
            history.append(dict(merges=k, train=sum(counts[:20]),
                                test=sum(counts[20:]), by_article=counts))
        if k == max(BUDGETS):
            break
        counts = Counter((a,b) for row in rows[:20] for a,b in zip(row,row[1:])
                         if KHMER.fullmatch(a) and KHMER.fullmatch(b)
                         and a+b not in vocab and a+b not in expanded)
        # Prefer the first pair encountered in the training text when counts tie.
        pair, freq = counts.most_common(1)[0]
        expanded["".join(pair)] = pair
        rules.append(dict(pair=pair, training_occurrences=freq))
        rows = [merge(row, pair) for row in rows]
    return dict(model=MODEL, revision=REVISION, examples=examples,
                train_articles=[1,20], test_articles=[21,30],
                base_tokens=sum(base), history=history, rules=rules)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", type=Path)
    print(json.dumps(run(parser.parse_args().inputs), ensure_ascii=False, indent=2))
