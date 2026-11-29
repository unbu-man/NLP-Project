# SeaLLM 7B v2.5

Class project for the Department of Applied Mathematics and Statistics, Institute of Technology of Cambodia. Alibaba DAMO Academy adapted the pretrained Gemma 7B checkpoint to Southeast Asian languages, including Khmer.

- [Class presentation (PowerPoint)](docs/SeaLLM_7B_v2.5_Presentation.pptx)
- [Report (Word)](docs/SeaLLM_7B_v2.5_Report.docx)
- [Tokenizer study (notebook with saved results)](experiment/SeaLLM_Tokenizer_Study.ipynb)
- [Reproduction script](experiment/tokenizer_study.py)

## Interactive presentation

[Open the live browser presentation](https://rawcdn.githack.com/unbu-man/NLP-Project/762652ed033afb955089d6fe4cd95384ff48c9e6/docs/index.html). If the preview shows a notice, choose **Open the page**.

[Open the training loss demo (Slide 7)](https://rawcdn.githack.com/unbu-man/NLP-Project/762652ed033afb955089d6fe4cd95384ff48c9e6/docs/index.html#loss)

The [browser deck](docs/index.html) includes step-by-step model equations, the parameter count, causal attention and a training-loss graph, custom SeaLLM tokenization, and the UDHR breakdown. Set the epoch limit and learning rate, then click **Start training** once. The demo updates the loss graph automatically after each epoch and stops at the selected limit. **Reset** clears the run so you can edit the settings. Its advanced settings include the target token and starting logits. The slide selector, arrow keys, and full-screen control support a live presentation. The appendix lists all 88 Khmer-script entries with their token IDs.

GitHub Pages publishing source is `main` and `/docs`. In the repository settings, select **Pages → Deploy from a branch → main → /docs** to publish it at `https://unbu-man.github.io/NLP-Project/`.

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
