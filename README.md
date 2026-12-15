# SeaLLM 7B v2.5

**[Present SeaLLM in class](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html)** · [Earlier 29-slide PDF](details/SeaLLM_Lecture.pdf) · [Offline HTML](https://raw.githack.com/unbu-man/NLP-Project/details/details/SeaLLM_Lecture.html?offline=1)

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

**[Start here · Embeddings and multi-head attention](https://raw.githack.com/unbu-man/NLP-Project/details/details/learn.html)** · [Try the decoder](https://raw.githack.com/unbu-man/NLP-Project/details/details/learn.html#step-14) · [Phone PDF](details/Foundations.pdf)

**[Details · 15 whiteboard slides](details/)** · [PowerPoint](details/details.pptx) · [PDF](details/details.pdf)

Class project for the Department of Applied Mathematics and Statistics, Institute of Technology of Cambodia. Alibaba DAMO Academy adapted the pretrained Gemma 7B checkpoint to Southeast Asian languages, including Khmer.

- [Class presentation with speaker notes (PowerPoint)](docs/SeaLLM_7B_v2.5_Presentation.pptx) · [PDF handout](docs/SeaLLM_7B_v2.5_Presentation.pdf)
- [Download the interactive class presentation](docs/SeaLLM_Class.html) and open the downloaded HTML in a browser.
- [Report (Word)](docs/SeaLLM_7B_v2.5_Report.docx)
- [Tokenizer study (notebook with saved results)](experiment/SeaLLM_Tokenizer_Study.ipynb)
- [Reproduction script](experiment/tokenizer_study.py)

## Interactive presentation

**What comes after ខ្មែ?** The class lesson follows the first four pieces of ខ្មែរ as the decoder predicts រ. The [37-slide PowerPoint](docs/SeaLLM_7B_v2.5_Presentation.pptx) and 41-slide browser deck contain the same 24 worked steps. The browser also has live controls. Open **Notes** for the spoken explanations and Khmer prompts. Choose **Show steps one at a time** to walk through each calculation.

| Topic | PowerPoint | Browser |
|---|---:|---:|
| Word split, target shift and architecture | 1–6 | 1–9 |
| Model sizes, embeddings, RMSNorm, Q/K/V and RoPE | 7–11 | 10–14 |
| Causal masking, attention weights and weighted values | 12–15 | 15–19 |
| Residuals, GeGLU, logits, softmax and generation | 16–21 | 20–25 |
| Cross-entropy and one gradient update | 22–24 | 26–28 |
| Training, parameter counts and fine-tuning | 25–30 | 29–34 |
| Tokenizer findings, article statistics and vocabulary | 31–37 | 35–41 |

The pinned tokenizer gives 17 tokens for ខ្ញុំរៀនភាសាខ្មែរ with no special tokens. Its last five IDs match the word in [the study](results/khmer_word_splits.csv). Use the sentence and prefix presets in the tokenizer demo to check them. The worked example uses invented two-dimensional weights, quarter-turn positional rotations and three output choices. All hidden states, probabilities and optimization steps in that example are illustrative. We measured tokenization and did not run the full checkpoint.

For the board layout, each query occupies a column. The score at row j and column t is the dot product of key j and query t divided by the square root of head width, plus a mask of −∞ if j > t. Softmax across keys makes each column sum to one. Transposing this arrangement gives the row layout in the animation.

- **Attention demo.** At position 4 with scale 1, verify the output (0.87534, 0.43767). Try scale 0 for four equal weights.
- **Training demo.** Start with one epoch and learning rate 0.5. The example loss for រ drops from 0.25965 to 0.21794. Reset before changing the settings. This simulation updates logits directly.
- **Present without Wi-Fi.** Download [SeaLLM_Class.html](docs/SeaLLM_Class.html) and open it locally. Built-in examples, notes and demos work offline. New custom tokenizer inputs require the Hugging Face download.
- **Run from source.** From the repository root run `python -m http.server 8000`, then open [the class slides](http://localhost:8000/docs/) or [the first derivation](http://localhost:8000/docs/#khmer-sequence). [Worked examples](docs/course.js) · [Slide rendering](docs/lesson-view.js) · [Interactive calculations](docs/slides.js).

The formulas are explained on the slides, with sources for [scaled dot-product attention](https://arxiv.org/pdf/1706.03762#page=4), [cross-entropy](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html), and [sample standard deviation](https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm).

GitHub Pages publishing source is `main` and `/docs`. In the repository settings, select **Pages → Deploy from a branch → main → /docs** to publish it at `https://unbu-man.github.io/NLP-Project/`.

## Team presentation

- [Open all 12 team slides](https://rawcdn.githack.com/unbu-man/NLP-Project/a4d69206d380d704857e767229db0365cc06bbf6/team/index.html)
- [Team slide files](team/) · [Original PowerPoint](team/SeaLLM_Architecture_Team.pptx)

## Architecture and training

The decoder uses 28 blocks, 3,072-dimensional token embeddings, 16 attention heads, 16 key/value heads, and 256 dimensions per head. It uses RoPE, RMSNorm, and a GeGLU feed-forward network with width 24,576. Its output layer shares the embedding weights. The total is 8,537,680,896 unique parameters, verified against the checkpoint index. [Model configuration](https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/blob/main/config.json) · [Gemma code](https://github.com/huggingface/transformers/blob/main/src/transformers/models/gemma/modeling_gemma.py) · [Checkpoint index](https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/blob/main/model.safetensors.index.json)

The team continued pretraining on regional data, performed multilingual supervised fine-tuning, and aligned the model using Direct Preference Optimization (DPO). The public model card and technical report leave the optimizer for this checkpoint unspecified. [Model card](https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5) · [Nguyen et al. (2024), *SeaLLMs – Large Language Models for Southeast Asia*, arXiv:2312.00738v2](https://arxiv.org/pdf/2312.00738v2)

## Tokenizer results

SeaLLM v2.5 inherits Gemma’s shared vocabulary of 256,000 entries. The audit found [88 entries containing Khmer script](results/khmer_vocabulary.csv), with IDs and code points for every piece. The [script counts](results/script_coverage.csv) describe Unicode writing systems and can overlap. English, Vietnamese, Indonesian, Malay, and Tagalog share many Latin-script pieces, so the tokenizer has no exact exclusive quota for each of them.

| Language | UDHR Article 1 | Articles 1–30 | Relative to English |
|---|---:|---:|---:|
| English | 32 | 1,530 | 1.00× |
| Khmer | 187 | 8,095 | 5.29× |
| Indonesian | 43 | 1,998 | 1.31× |
| Vietnamese | 47 | 2,228 | 1.46× |

The experiment compares the article bodies across four UDHR editions. It normalizes text to NFC and counts each article independently, excluding article headings, BOS/EOS tokens and chat templates. Translation length and wording affect the comparison. [Measured totals](results/udhr_token_counts.csv) · [Article-level counts](results/udhr_by_article.csv) · [Khmer word splits](results/khmer_word_splits.csv)

## Reproduce the run

```bash
python -m pip install -r requirements.txt
python experiment/tokenizer_study.py
```

The script verifies the hashes of the [pinned tokenizer file](https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5/blob/5d4c0d04ed7bb32857114a2a61878997d1b7858c/tokenizer.json) and four [UDHR in XML editions](https://www.azcunadynamics.com/udhr), then writes the CSVs. It accepts `--tokenizer-json` and `--udhr-dir` to reuse the same input files locally. The experiment loads only the tokenizer. The architecture explanation also draws on the [Gemma report](https://arxiv.org/html/2403.08295v4) and [A Mathematical Framework for Transformer Circuits](https://transformer-circuits.pub/2021/framework/index.html).
