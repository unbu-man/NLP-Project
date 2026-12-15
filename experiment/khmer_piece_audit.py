"""Audit the pinned SeaLLM-7B-v2.5 tokenizer, without model weights.

From the repository root, install tokenizers, regex and huggingface_hub, then run
python experiment/khmer_piece_audit.py > results/khmer_piece_audit.json
Use --tokenizer PATH for an existing copy of the pinned tokenizer.json.
"""
import argparse
import json
import unicodedata as u
from collections import Counter
from pathlib import Path

import regex
from tokenizer_study import (MODEL, REVISION, TOKENIZER_SHA256, Tokenizer,
                             check_sha256, hf_hub_download)

WORDS = ("ក", "ខ្មែរ", "ខ្ញុំ", "មាន", "ស្រី", "សាលា", "កម្ពុជា", "សួស្តី",
         "សេរីភាព", "សិទ្ធិមនុស្ស")
SCRIPT = regex.compile(r"\p{Script=Khmer}")


def group(piece):
    if len(piece) > 1:
        return "Two code points" if len(piece) == 2 else "Longer pieces"
    if u.name(piece).startswith("KHMER LETTER "):
        return "Consonants"
    if u.name(piece).startswith("KHMER INDEPENDENT VOWEL "):
        return "Independent vowels"
    if u.category(piece).startswith("M"):
        return "Combining marks"
    if u.category(piece) == "Nd":
        return "Decimal digits"
    return "Other signs and symbols"


def audit(path):
    path = path or Path(hf_hub_download(MODEL, "tokenizer.json", revision=REVISION))
    check_sha256(path.read_bytes(), TOKENIZER_SHA256, "tokenizer")
    tok = Tokenizer.from_file(str(path))
    vocab = tok.get_vocab(with_added_tokens=True)
    matches = sorted(((p, i) for p, i in vocab.items() if SCRIPT.search(p)),
                     key=lambda p: p[1])
    longer = [dict(piece=p, id=i, unicode=[f"U+{ord(c):04X}" for c in p])
              for p, i in matches if len(p) > 1]
    examples = []
    for word in WORDS:
        encoded = tok.encode(word, add_special_tokens=False)
        if tok.decode(encoded.ids, skip_special_tokens=False) != word:
            raise ValueError(f"Failed round trip for {word}")
        examples.append(dict(word=word, ids=encoded.ids, pieces=encoded.tokens))
    return dict(model=MODEL, revision=REVISION, sha256=TOKENIZER_SHA256,
                vocabulary=len(vocab), khmer_script_entries=len(matches),
                percentage=100 * len(matches) / len(vocab),
                groups=Counter(group(p) for p, _ in matches),
                multi_codepoint_entries=longer, examples=examples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tokenizer", type=Path)
    print(json.dumps(audit(parser.parse_args().tokenizer), ensure_ascii=False, indent=2))
