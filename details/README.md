# SeaLLM 7B v2.5 · Details

**[Start here · Embeddings and multi-head attention](https://raw.githack.com/unbu-man/NLP-Project/details/details/learn.html)** · [Try the decoder](https://raw.githack.com/unbu-man/NLP-Project/details/details/learn.html#step-14) · [Phone PDF](Foundations.pdf)

## Before the slides

Follow **ខ្មែ → ខ្មែរ** in 14 short steps. Each step has a Khmer speaking cue. The IDs are real SeaLLM tokenizer results. The vectors, weights and three possible endings belong to a small teaching example that runs in your browser.

1. Try the four words in step 2. Compare the number of tokens with the number of letters you see.
2. In steps 3–8, turn an ID into a vector and calculate one head’s attention weights.
3. In steps 9–13, combine two heads and follow the result through the feed-forward layer, prediction and loss. Compare the small example with SeaLLM.
4. In step 14, set the query scale to zero. Each visible position should receive 25%. Reset, change the fifth value with the mask on, then repeat with it off. Tap **Run four checks** to verify the results.

To work offline, download [the lesson](learn.html) and [the boards](index.html) into the same folder. Save [Foundations.pdf](Foundations.pdf) beside them for the PDF link.

## [15 whiteboard slides](https://raw.githack.com/unbu-man/NLP-Project/details/details/index.html)

[PowerPoint with speaker notes](details.pptx) · [PDF for phones](details.pdf) · [Browser presentation](index.html)

Download the HTML file and open it in your browser. Choose **Next** or use the arrow keys. On a phone, rotate to landscape to see a larger board. Tap **Speaker notes** for the Khmer cue and English explanation.

The 15 boards follow ខ្មែ as the decoder predicts រ. Board 3 shows actual model dimensions. The small matrices, rotations, probabilities and training update are teaching examples. The token IDs come from the [tokenizer study](../results/khmer_word_splits.csv).

| Board | Topic |
|---|---|
| 1 | SeaLLM 7B v2.5   —   the next token |
| 2 | Shift the answer by one place |
| 3 | What happens inside SeaLLM? |
| 4 | Embedding and RMSNorm |
| 5 | One input becomes Q, K and V |
| 6 | Why is the fourth score different? |
| 7 | Mask the future |
| 8 | From scores to attention weights |
| 9 | Multiply V by the attention column |
| 10 | The two residual connections |
| 11 | Follow the feed-forward calculation |
| 12 | From the last hidden state to logits |
| 13 | Softmax over possible endings |
| 14 | How wrong was the prediction? |
| 15 | How does training change the score? |
