"""Reproduce the vocabulary audit and UDHR counts for SeaLLM 7B v2.5."""

import argparse
import csv
import hashlib
import re
import unicodedata
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET

import regex
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

MODEL = "SeaLLMs/SeaLLM-7B-v2.5"
REVISION = "5d4c0d04ed7bb32857114a2a61878997d1b7858c"
TOKENIZER_SHA256 = "d0d908b4f9326e0998815690e325b6abbd378978553e10627924dd825db7e243"
UDHR_MIRROR = "https://www.azcunadynamics.com/udhr/xml/"
EDITIONS = {
    "eng": ("English", "df73275821449df4db2b164e59bda812c834d80cacc8792a6f41d6fc331ce204"),
    "khm": ("Khmer", "531f9ebac469e2284cfc4c8b484a59149055d3a6f4e55b7b481e47d7b8492404"),
    "tha": ("Thai", "4794405502643a3f60568df3d7e841465650c374d02ad3af9fde952e984200b1"),
    "vie": ("Vietnamese", "ec4f9826b59a2aa29cd5562bb17b624657a51bb7275ebf44470129fbe09e6e5f"),
}
SCRIPTS = ("Khmer", "Thai", "Lao", "Myanmar", "Han", "Latin")
EXAMPLES = ("ខ្មែរ", "សិទ្ធិមនុស្ស", "សេរីភាព")
BYTE_TOKEN = re.compile(r"<0x[0-9A-F]{2}>")
WHITESPACE = re.compile(r"[ \t\r\n]+")


def check_sha256(data, expected, label):
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected:
        raise ValueError(f"Unexpected SHA-256 for {label}: {actual}")


def get_article_bodies(language_code, udhr_dir):
    filename = f"udhr_{language_code}.xml"
    if udhr_dir is None:
        with urlopen(UDHR_MIRROR + filename, timeout=30) as response:
            data = response.read()
    else:
        data = (udhr_dir / filename).read_bytes()
    check_sha256(data, EDITIONS[language_code][1], filename)

    articles = ET.fromstring(data).findall("{*}article")
    if [int(article.attrib["number"]) for article in articles] != list(range(1, 31)):
        raise ValueError(f"Expected Articles 1–30 in {filename}")

    bodies = []
    for article in articles:
        paragraphs = ["".join(p.itertext()) for p in article.findall(".//{*}para")]
        body = "\n".join(WHITESPACE.sub(" ", p.strip()) for p in paragraphs)
        if not body:
            raise ValueError(f"Empty article body in {filename}")
        bodies.append(body)
    return bodies


def write_csv(directory, filename, header, rows):
    with (directory / filename).open("w", encoding="utf-8", newline="") as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(header)
        writer.writerows(rows)


def write_vocabulary_results(tokenizer, output_dir):
    vocabulary = tokenizer.get_vocab(with_added_tokens=False)
    ordered = sorted(vocabulary.items(), key=lambda entry: entry[1])
    khmer = regex.compile(r"\p{Script=Khmer}")
    write_csv(output_dir, "khmer_vocabulary.csv", ("token_id", "piece", "unicode_codepoints"), (
        (token_id, piece, " ".join(f"U+{ord(c):04X}" for c in piece))
        for piece, token_id in ordered if khmer.search(piece)
    ))
    script_rows = []
    for script in SCRIPTS:
        pattern = regex.compile(rf"\p{{Script={script}}}")
        count = sum(bool(pattern.search(piece)) for piece, _ in ordered)
        script_rows.append((script, count, len(vocabulary)))
    write_csv(output_dir, "script_coverage.csv", ("script", "entries", "total_vocabulary"), script_rows)
    examples = []
    for phrase in EXAMPLES:
        pieces = tokenizer.encode(phrase, add_special_tokens=False)
        examples.extend((phrase, position, token, token_id) for position, (token, token_id)
                        in enumerate(zip(pieces.tokens, pieces.ids), start=1))
    write_csv(output_dir, "khmer_word_splits.csv", ("text", "position", "piece", "token_id"), examples)


def write_udhr_results(tokenizer, udhr_dir, output_dir):
    article_rows = []
    language_rows = []
    for code, (language, _) in EDITIONS.items():
        measurements = []
        for number, body in enumerate(get_article_bodies(code, udhr_dir), start=1):
            nfc = unicodedata.normalize("NFC", body)
            encoded = tokenizer.encode(nfc, add_special_tokens=False)
            if tokenizer.decode(encoded.ids, skip_special_tokens=False) != nfc:
                raise ValueError(f"Tokenizer round trip failed for {language}, Article {number}")
            measurements.append((len(encoded.ids), len(nfc),
                                 sum(bool(BYTE_TOKEN.fullmatch(piece)) for piece in encoded.tokens),
                                 len(tokenizer.encode(body, add_special_tokens=False).ids)))
        article_rows.extend((language, code, number, *row)
                            for number, row in enumerate(measurements, start=1))
        totals = tuple(map(sum, zip(*measurements)))
        language_rows.append((language, code, len(measurements), measurements[0][0], *totals))

    english_total = language_rows[0][4]
    columns = ("tokens_nfc", "characters_nfc", "byte_fallback_tokens", "tokens_before_nfc")
    write_csv(output_dir, "udhr_by_article.csv", ("language", "iso_639_3", "article", *columns), article_rows)
    write_csv(output_dir, "udhr_token_counts.csv",
              ("language", "iso_639_3", "articles", "article_1_tokens", *columns, "relative_to_english"),
              ((*row, f"{row[4] / english_total:.2f}") for row in language_rows))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tokenizer-json", type=Path, help="Use a local copy of the pinned tokenizer JSON")
    parser.add_argument("--udhr-dir", type=Path, help="Read the four original UDHR XML files from this directory")
    parser.add_argument("--output-dir", type=Path, default=Path("results"))
    args = parser.parse_args()

    tokenizer_path = args.tokenizer_json or Path(hf_hub_download(MODEL, "tokenizer.json", revision=REVISION))
    check_sha256(tokenizer_path.read_bytes(), TOKENIZER_SHA256, "tokenizer.json")
    tokenizer = Tokenizer.from_file(str(tokenizer_path))
    args.output_dir.mkdir(parents=True, exist_ok=True)
    write_vocabulary_results(tokenizer, args.output_dir)
    write_udhr_results(tokenizer, args.udhr_dir, args.output_dir)


if __name__ == "__main__":
    main()
