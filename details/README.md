# SeaLLM 7B v2.5 · Details

**[Present SeaLLM in class](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html)** · [Earlier 29-slide PDF](SeaLLM_Lecture.pdf) · [Offline HTML](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html?offline=1)

[Read the complete English and Khmer presentation script](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#script-1)

| Section | Slides | Presentation guide |
|---|---|---|
| [Lecture review](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-3) | 3–13 | Review embedding, attention, the feed-forward network, GELU and softmax. |
| [SeaLLM architecture](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-14) | 14–30 | Trace [Where is ITC?](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-15), inspect [one Khmer word](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-21) and [test the small decoder](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-30). |
| [Training and validation](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-31) | 31–46 | Calculate [reply loss](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-35), compare preferred replies and follow [both loss curves](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-40). |
| [Khmer comparison and solutions](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-47) | 47–57 | Inspect all 88 Khmer-script entries, compare UDHR article bodies, [merge the pieces of មាន](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-54) and [test additional Khmer merges](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-55). |

**Multilingual training · slides 42–46**

[42. One model, several languages](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-42) · [43. Preparing multilingual data](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-43) · [44. Which weights are shared?](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-44) · [45. Cross-lingual transfer](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-45) · [46. Why Khmer uses more pieces here](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-46)

We encoded classroom translations of “I love Cambodia” with no special tokens. English used 3 tokens, Vietnamese 5, Thai 7 and Khmer 18. Slide 45 uses hypothetical evaluation scores to explain transfer. To reproduce the [token IDs](https://github.com/unbu-man/NLP-Project/blob/details/results/multilingual_examples.json), run `python experiment/multilingual_examples.py` from the repository root with the tokenizer study dependencies.

The 57-slide lecture includes seven slides adapted from [Doeun Bunheng’s team guide](https://doeunbunheng.github.io/NLP_model_seallm_v2.5/SeaLLM_Speaking_Guide.html). Each has an **Original** button for the source slide and a bilingual **Script**.

[12. Residual addition](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-12) · [20. From the question to the next token](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-20) · [33. Where the reply begins](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-33) · [39. Checking a preference pair](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-39) · [48. Bytes and Khmer tokens](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-48) · [53. Sequence length and attention](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-53) · [57. What we learned](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-57)

Tap the yellow **Example** button on slides [15](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-15), [17](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-17), [18](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-18) and [36](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-36) to work through attention, RMSNorm, the FFN gate and a weight update. On [slide 50](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-50), **Words** shows the vocabulary breakdown and ten Khmer examples. On [slide 51](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html#talk-51), **Compare** keeps the team’s six-language study with the preamble separate from our article-body counts. Close each example to resume the slide.

The Khmer merge pilot learns rules on articles 1–20. With 128 extra merges, articles 21–30 take 2,218 pieces instead of 3,793, a 41.5% reduction. All texts decode exactly. Language model weights, answer quality and inference speed were outside this experiment. From the repository root, install the dependencies in the study and run `python experiment/khmer_merge_test.py > results/khmer_merge_test.json`. Use `--inputs DIR` for local tokenizer.json and udhr_khm.xml files.

Tap **→** to reveal the next line, **←** to go back or use Shift and an arrow key to move by whole slides. The source line opens references. The menu opens the slide list and the detailed lesson. Select **← Lecture** to return. The PDF preserves the earlier 29-slide edition.

The small character decoder starts with 80 updates in the architecture example. The interactive training run starts at zero on slide 40. Slide 41 recomputes the full 160-step run with the same seed and data. Both use the same loss scale for training and validation. The experiment runs locally and its scores are separate from the SeaLLM checkpoint. The shared vocabulary supports overlapping scripts, so the presentation gives measured script counts. The additional Thai count uses the same Unicode Script test as the other counts on the pinned vocabulary.

**[Open the combined team speaking guide](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s1)** · [Lecture review](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s1) · [Architecture](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s13) · [Training](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s25) · [Khmer comparison and solutions](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s37)

This version pairs 44 selected slides from [Doeun Bunheng’s original guide](https://doeunbunheng.github.io/NLP_model_seallm_v2.5/SeaLLM_Speaking_Guide.html) with seven interactive examples from the lecture. Try the [next-character scores](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s24), [validation curve](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s35), [88 Khmer pieces](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s42) and [held-out merge experiment](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Team_Guide.html#s48). The team’s six-language comparison includes the preamble. The separate merge experiment tests only Khmer article bodies 21–30.

**[Open the 54-slide interactive SeaLLM lesson](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Studio.html)** · [Block explorer](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Studio.html#architecture) · [Training lab](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Studio.html#train) · [Khmer study](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Studio.html#khmer)

## Interactive classroom

Open [SeaLLM_Studio.html](SeaLLM_Studio.html) in a browser or use the link above. The downloaded file includes the equations, diagrams, model and measured data. External references need an internet connection. On a phone, tap **Explore** to reach the controls and **Zoom** to expand a diagram. Tap an equation to enlarge it.

| Slides | What to present |
|---|---|
| 1–26 | Write one token per column. Follow X through attention Y and the feed-forward update Z. Use **Show the full derivation** for the intermediate steps. |
| 27–36 | Choose any decoder block. Follow both residual paths. Compare the published sizes with the smaller live calculation. |
| 37–48 | Walk through the reported adaptation process. Compare the two masks, the optimizer and the preference objective. Train the teaching model and test a prefix. |
| 49–54 | Inspect Khmer IDs, script coverage, all Khmer-script entries, article counts and the context budget. |

### Class exercise

1. Open [one training update](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Studio.html#walk). Press **Step** to move from the embedding to backpropagation. Only the final frame applies an update.
2. Open [the training controls](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Studio.html#train). Reset, keep the original Khmer lines and default settings, then press **+80 steps**. In a local browser run the mean training loss fell from 2.405 to 0.196. Validation reached about 0.918 at step 60 and rose to 0.987 at step 80.
3. Choose **Test prefix** and enter **ខ្មែ**. The default run selected **រ**. This word occurs in training. The result illustrates memorization, not general language ability.
4. Edit the training words and sample again. The validation line uses the training alphabet and never supplies gradients. The network lives in this browser tab. Reloading resets it.

The live decoder uses Unicode characters, one block, two heads, fixed RMS scales, a gated FFN, and untied readout weights. Adam and full-batch gradient descent are classroom options. The exact SeaLLM v2.5 optimizer is unconfirmed. **The actual checkpoint is not trained or executed by the deck.**

The separate Khmer BPE panel uses the relevant rows and merges of the pinned tokenizer, with byte fallback. The script table adds Thai to the original five rows by applying the same Unicode Script property test as [the audit](../experiment/tokenizer_study.py) to the base vocabulary. Token pieces shared by languages cannot be assigned exclusively. Shapes, training sources and data links are provided on each slide. KaTeX and Caveat licenses are embedded in the HTML.

## Earlier lessons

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
