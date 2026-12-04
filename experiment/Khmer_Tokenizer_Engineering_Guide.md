# How a tokenizer learns to use fewer Khmer tokens

A tokenizer can learn to encode a recurring Khmer word as one token. A language model can then use that token at one position when it reads or generates text. This guide follows the data from raw text through Byte Pair Encoding (BPE), token IDs, embeddings, and next-token training.

## 1. Start with your SeaLLM measurement

Your SeaLLM-7B-v2.5 study shows that `ខ្មែរ` takes five tokens. The pieces and IDs below are from your saved CSV.

| Position | Piece | Unicode code point | SeaLLM token ID |
|---:|---|---|---:|
| 1 | `ខ` | U+1781 | 243106 |
| 2 | `្` | U+17D2 | 239532 |
| 3 | `ម` | U+1798 | 240970 |
| 4 | `ែ` | U+17C2 | 243580 |
| 5 | `រ` | U+179A | 240175 |

Those five IDs come from one released vocabulary. Your browser demo downloads the tokenizer and applies its saved merge ranks. That makes it a baseline for measuring a new Khmer tokenizer. The vocabulary has 256,000 total entries, so changing **which pieces are in the vocabulary** matters alongside changing its size.

Project sources · [Saved token splits](https://github.com/unbu-man/NLP-Project/blob/5b1c93579e0218eeb93c85d786f72bcbe93fad39/results/khmer_word_splits.csv) · [Browser tokenizer engine](https://github.com/unbu-man/NLP-Project/blob/5b1c93579e0218eeb93c85d786f72bcbe93fad39/docs/tokenizer-engine.js) · [SeaLLM model config](https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/blob/5d4c0d04ed7bb32857114a2a61878997d1b7858c/config.json)

## 2. Follow one BPE training run

Choose how to normalize text, where to split it into chunks, and which starting units to use. OpenAI’s educational `tiktoken` implementation splits text into chunks with a regular expression and starts with 256 possible byte values. In the example below, we start with Unicode code points to make the Khmer pieces visible. Khmer text generally has no spaces between words, so a Khmer tokenizer needs chunking rules that allow the combinations you want to learn.

For each training step, count every adjacent pair of current symbols inside the chunks. Pick the pair with the highest frequency, add the combined piece to the vocabulary, and replace each non-overlapping occurrence. Count again on the updated chunks. Stop at the vocabulary or merge budget. A **bigram is a pair of current symbols**. Once a merged symbol exists, it can form another bigram with its neighbor.

Suppose `ខ្មែរ` appears twice and `ខ្លា` once, each in its own training chunk. This starts at 14 code-point tokens. Some counts tie after the first merge. The example follows the first pair encountered when counts tie.

| Step | Learned rule | Merged occurrences | Remaining tokens |
|---:|---|---:|---:|
| 0 | Start with code points | — | 14 |
| 1 | `ខ` + `្` → `ខ្` | 3 | 11 |
| 2 | `ខ្` + `ម` → `ខ្ម` | 2 | 9 |
| 3 | `ខ្ម` + `ែ` → `ខ្មែ` | 2 | 7 |
| 4 | `ខ្មែ` + `រ` → `ខ្មែរ` | 2 | 5 |

During **encoding**, the tokenizer starts from the same base units and applies the available merge with the best saved rank. During **decoding**, it reconstructs the text from the ID-to-piece mapping. In a byte-level implementation, it concatenates the bytes before decoding UTF‑8 because a single token can contain only part of a character.

General sources · [Sennrich et al., Section 3.2 and Algorithm 1](https://aclanthology.org/P16-1162.pdf#page=3) · [OpenAI’s `bpe_train()` and `bpe_encode()`](https://github.com/openai/tiktoken/blob/main/tiktoken/_educational.py) · [Khmer orthography and word boundaries](https://r12a.github.io/scripts/khmr/km.html)

## 3. Run a small Python demo

Paste this into one Colab cell. It uses the Python standard library. The demo returns pieces directly so you can inspect the merges. A tokenizer used by a model also assigns integer IDs to its vocabulary entries and defines how to handle unseen symbols.

```python
from collections import Counter


def merge_pair(parts, pair):
    merged = []
    index = 0
    while index < len(parts):
        if tuple(parts[index:index + 2]) == pair:
            merged.append("".join(pair))
            index += 2
        else:
            merged.append(parts[index])
            index += 1
    return merged


def train_bpe(texts, num_merges):
    chunks = [list(text) for text in texts]
    ranks = {}
    for rank in range(num_merges):
        counts = Counter(
            pair for chunk in chunks for pair in zip(chunk, chunk[1:])
        )
        if not counts:
            break
        pair = max(counts, key=counts.get)
        ranks[pair] = rank
        chunks = [merge_pair(chunk, pair) for chunk in chunks]
        print(rank + 1, pair, "->", "".join(pair), sum(map(len, chunks)))
    return ranks


def encode(text, ranks):
    parts = list(text)
    while True:
        candidates = [pair for pair in zip(parts, parts[1:]) if pair in ranks]
        if not candidates:
            return parts
        pair = min(candidates, key=ranks.get)
        parts = merge_pair(parts, pair)


ranks = train_bpe(["ខ្មែរ", "ខ្មែរ", "ខ្លា"], num_merges=4)
for text in ["ខ្មែរ", "ខ្លា", "ខ្មែរ ខ្លា"]:
    pieces = encode(text, ranks)
    assert "".join(pieces) == text
    print(text, "->", pieces, f"({len(pieces)} tokens)")

assert encode("ខ្មែរ", ranks) == ["ខ្មែរ"]
assert len(encode("ខ្លា", ranks)) == 3
```

The totals after each merge are `11, 9, 7, 5`. For the toy encoder, `ខ្មែរ` uses one token, `ខ្លា` uses three, and the line containing both words uses five including the space. These numbers come from the tiny example corpus.

## 4. Follow the IDs into the language model

Once the tokenizer is fixed, token IDs index an embedding table with shape `(vocab_size, hidden_size)`. Each token occupies one position. A causal Transformer produces a vector of scores over the vocabulary at each position. The label for each position is the next token ID from the training text.

For an illustrative split of `The cat sleeps`, the targets line up like this.

| Tokens visible at the prediction position | Next-token target |
|---|---|
| `[The]` | `[ cat]` |
| `[The] [ cat]` | `[ sleeps]` |

If the model assigns the correct next token a probability of 0.10, the loss for that position is `−ln(0.10) ≈ 2.30`. At probability 0.60, the loss is about `0.51`. Backpropagation adjusts the model weights using the average loss across valid positions. The tokenizer’s merges remain fixed during ordinary language-model training.

This connects directly to your Khmer example. If `ខ្មែរ` has one ID, it occupies one embedding position and can be generated in one step when it appears in that form. If it uses five IDs, it occupies five positions and is generated over five steps. A bigger vocabulary can buy shorter sequences, but it also adds embedding rows and expands the number of output scores per position.

General sources · [Hugging Face’s causal language-model training walkthrough](https://huggingface.co/learn/llm-course/chapter7/6) · [OpenAI’s overview of model training](https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-foundation-models-are-developed)

## 5. Design the Khmer experiment

1. **Prepare text.** For a Khmer–English tokenizer, use representative text from both languages, with the Khmer sources you intend to support. Deduplicate and split by document or source group before training. Keep your UDHR test and any interview test questions out of the training corpus.
2. **Train candidates.** Try SentencePiece BPE with 4,000 and 8,000 entries as starting settings. Apply the same explicit NFC normalization before each encoder if you want to reproduce the study’s comparison. Document each encoder’s internal normalization and whitespace settings, and keep experiments that change them distinguishable.
3. **Compare on identical inputs.** Run the released SeaLLM tokenizer and each candidate on the same held-out lines with special tokens consistently excluded. Report Khmer and English totals separately. Check tokenization inside full sentences, where adjacent text and whitespace can affect the split.
4. **Check that the text survives.** Compare `decode(encode(text))` against the expected normalized text, including spaces, Khmer marks, mixed Khmer–English text, and punctuation. Track unknown tokens or byte fallback where applicable.
5. **Report the reduction.** Use `100 × (baseline tokens − candidate tokens) / baseline tokens`. For example, going from 10,000 to 6,000 held-out tokens is a 40% reduction. Compare those savings with the extra vocabulary entries.

You can run this tokenizer comparison in Colab without loading SeaLLM’s 7B weights. If you later extend SeaLLM, keep the existing IDs, resize the embedding table for the added IDs, and train the model to use those new pieces. A newly trained vocabulary has its own ID mapping, so use it as a standalone comparison until you have a compatible model.

General sources · [SentencePiece paper, Sections 3.1–3.2](https://aclanthology.org/D18-2012.pdf#page=2) · [SentencePiece training options](https://github.com/google/sentencepiece/blob/master/doc/options.md) · [Hugging Face guide to customizing tokenizers](https://huggingface.co/docs/transformers/main/custom_tokenizers)
