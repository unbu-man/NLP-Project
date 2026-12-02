# SeaLLM 7B v2.5

Class project for the Department of Applied Mathematics and Statistics, Institute of Technology of Cambodia. Alibaba DAMO Academy adapted the pretrained Gemma 7B checkpoint to Southeast Asian languages, including Khmer.

- [Class presentation (PowerPoint)](docs/SeaLLM_7B_v2.5_Presentation.pptx)
- [Report (Word)](docs/SeaLLM_7B_v2.5_Report.docx)
- [Colab notebook (parameter count, training-loss demo, and interactive tokenizer)](experiment/SeaLLM_Parameter_Count_Colab.ipynb)
- [Tokenizer study (notebook with saved results)](experiment/SeaLLM_Tokenizer_Study.ipynb)
- [Reproduction script](experiment/tokenizer_study.py)

## Interactive presentation

[Open the live browser presentation](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html). If the preview shows a notice, choose **Open the page**.

[Open the team’s architecture slides in your browser](https://rawcdn.githack.com/unbu-man/NLP-Project/dadbc1b9da3364ed4d2dbd12708dd7f06c3c2955/team/index.html) · [PDF copy](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/SeaLLM_Architecture_Team.pdf) · [Original PowerPoint](team/SeaLLM_Architecture_Team.pptx). The editable web files are in the [team folder](team/).

On [Slide 2](https://rawcdn.githack.com/unbu-man/NLP-Project/dadbc1b9da3364ed4d2dbd12708dd7f06c3c2955/team/index.html#slide-2), choose **Start animation** to follow the diagram from token IDs through all 28 decoder blocks to the output head. Use **View config.json** to check the model settings. On [Slide 3](https://rawcdn.githack.com/unbu-man/NLP-Project/dadbc1b9da3364ed4d2dbd12708dd7f06c3c2955/team/index.html#slide-3), choose **Start lookup** to follow the first two token IDs and the last token ID through the embedding lookup.

The slides show how SeaLLM predicts the next token, how we counted its parameters, and what we found when we ran the tokenizer on Khmer and three other languages. Use **Notes** for a short explanation of each slide.

[Slide 2 introduces the math behind SeaLLM](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#math-foundations). [Slide 3 shows the model architecture](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#architecture-specs). Expand **Full config.json** to see all the released settings. Slide 4 explains [vocabulary and embedding](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#architecture), and Slide 5 shows the two residual updates [inside a decoder block](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#block).

Slide 6 shows the [architecture workflow](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#architecture-workflow) from Khmer input to next-token probabilities.

On Slide 7, click **Start** to watch the [decoder workflow](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#decoder-workflow) repeat the full sequence of operations in all 28 blocks. After Block 28 finishes, its output goes to final RMSNorm.

The next slides cover [multi-head attention](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#attention), [RoPE](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#rope), [RMSNorm](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#rmsnorm), [GeGLU](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#feed-forward), and the [tied output layer](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#output).

[Slide 13 shows the full parameter calculation](https://rawcdn.githack.com/unbu-man/NLP-Project/f731796c238f532b42877ddace9f7ffa63307059/docs/index.html#parameters). Expand **Show the projection shapes and exact source fields** for the matrix dimensions and configuration fields.

On the training slide, choose the epoch limit and learning rate, then click **Start training** once. The graph adds one point per epoch. Click **Reset** to try different settings.

The code follows the same steps shown on the slides. [Attention and training demo code](docs/slides.js) · [Tokenizer study script](experiment/tokenizer_study.py)

The formulas are explained on the slides, with sources for [scaled dot-product attention](https://arxiv.org/pdf/1706.03762#page=4), [cross-entropy](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html), and [sample standard deviation](https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm).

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
