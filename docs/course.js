// Worked lesson shared with the classroom PowerPoint. Numeric examples use teaching weights.
export const lesson = [
  {
    "key": "khmer-sequence",
    "part": "Input",
    "title": "What comes after ខ្មែ?",
    "question": "Read the first four pieces of ខ្មែរ. Which token completes the word?",
    "formula": "w₁, …, wₜ  →  wₜ₊₁",
    "lines": [
      [
        "Start with text",
        "ខ្ញុំរៀនភាសាខ្មែរ means “I study Khmer.” The tokenizer produces 17 IDs without special tokens."
      ],
      [
        "Zoom in",
        "The last five IDs also encode ខ្មែរ on its own. We restart the position count at 1 for this word."
      ],
      [
        "Hide the ending",
        "Use positions 1–4 as context. The correct answer at position 5 is រ, ID 240175."
      ]
    ],
    "cap": "Measured token IDs",
    "rows": [
      [
        "Position",
        "Piece",
        "ID"
      ],
      [
        "1",
        "ខ",
        "243106"
      ],
      [
        "2",
        "◌្",
        "239532"
      ],
      [
        "3",
        "ម",
        "240970"
      ],
      [
        "4",
        "◌ែ",
        "243580"
      ],
      [
        "5",
        "រ",
        "240175"
      ]
    ],
    "insight": "The dotted circle makes a combining mark visible. It adds no token.",
    "notes": "Read the sentence aloud, then cover the final row. A token is an entry in the vocabulary. A Khmer word can require several entries. We counted this sentence with the pinned tokenizer, NFC text and no BOS, EOS or chat template. Positions 13–17 of the sentence form our five-token example. The training label comes from the observed text.",
    "km": "យើងប្រើបួនថូខិនដំបូង ដើម្បីទាយថូខិនទីប្រាំ គឺអក្សរ រ។",
    "refs": "tokenizer,run,studyCode",
    "label": "Tokenizer measurement",
    "focus": 5
  },
  {
    "key": "shift",
    "part": "Input",
    "title": "One word gives four training targets",
    "question": "How can the decoder learn from every position at once?",
    "formula": "zₜ  →  pₜ  →  wₜ₊₁",
    "lines": [
      [
        "Make the input",
        "Keep the tokens in order. At position t, the decoder can use tokens 1 through t."
      ],
      [
        "Shift the labels",
        "Pair each state zₜ with the next observed token. The first state predicts the coeng mark."
      ],
      [
        "Stop at the boundary",
        "Here we omit start and end tokens. With five pieces we can score four transitions."
      ]
    ],
    "cap": "Inputs and next labels",
    "rows": [
      [
        "t",
        "Visible prefix",
        "Target"
      ],
      [
        "1",
        "ខ",
        "◌្"
      ],
      [
        "2",
        "ខ្",
        "ម"
      ],
      [
        "3",
        "ខ្ម",
        "◌ែ"
      ],
      [
        "4",
        "ខ្មែ",
        "រ"
      ]
    ],
    "insight": "The label moves one place ahead. The mask keeps the answer out of the input at that position.",
    "notes": "The full training sequence is known, so the four predictions can be calculated in parallel. Each query has a different visibility limit. The row at t = 4 is our running calculation. The last state has no next label in this isolated example. In generation, the next token must be chosen before it becomes new context.",
    "km": "នៅទីតាំងនីមួយៗ ម៉ូដែលប្រើអ្វីដែលបានឃើញ ដើម្បីទាយថូខិនបន្ទាប់។",
    "refs": "run,loss,attentionMath",
    "label": "Training setup",
    "focus": 4
  },
  {
    "key": "two-scales",
    "part": "Input",
    "title": "Which numbers come from SeaLLM?",
    "question": "Keep the measured IDs, then shrink the arithmetic so we can do it by hand.",
    "formula": "ID 243580  →  x₄  →  z₄  →  score for រ",
    "lines": [
      [
        "Keep the evidence",
        "The text, vocabulary IDs and article counts come from the released tokenizer."
      ],
      [
        "Choose small weights",
        "We assign two numbers to each token and use one decoder block. All scores below are illustrative."
      ],
      [
        "Keep the same question",
        "At position 4, how much probability will the model assign to the correct next token?"
      ]
    ],
    "cap": "Model and classroom sizes",
    "rows": [
      [
        "Quantity",
        "SeaLLM",
        "Example"
      ],
      [
        "Width",
        "3,072",
        "2"
      ],
      [
        "Heads",
        "16",
        "1"
      ],
      [
        "Head width",
        "256",
        "2"
      ],
      [
        "Blocks",
        "28",
        "1"
      ],
      [
        "Outputs",
        "256,000",
        "3"
      ]
    ],
    "insight": "The small model teaches the calculation. Its probabilities do not measure SeaLLM’s accuracy.",
    "notes": "The real model also has a 24,576-wide feed-forward layer and shares its input and output embedding weights. Our hand calculation uses a single intermediate channel and a separate three-row output matrix. We round for display only. The project did not load the full weights or collect actual hidden states.",
    "km": "លេខសម្គាល់ថូខិនមកពីការវាស់ជាក់ស្តែង។ តម្លៃវ៉ិចទ័រតូចៗជាឧទាហរណ៍សម្រាប់គណនា។",
    "refs": "run,config,code",
    "label": "Model comparison",
    "focus": -1
  },
  {
    "key": "embedding-step",
    "part": "Decoder",
    "title": "Look up a vector for each token",
    "question": "How does ID 243580 become the input vector x₄?",
    "formula": "xₜ = √d × E[idₜ]",
    "lines": [
      [
        "Choose a row",
        "E stores one vector per vocabulary ID. SeaLLM has 256,000 rows and 3,072 columns."
      ],
      [
        "Scale by width",
        "Gemma multiplies the row by √d. With d = 2, choose E[243580] = (√2, √2)."
      ],
      [
        "Multiply each coordinate",
        "√2 × √2 = 2, so x₄ = (2, 2). Keep this vector for the first residual addition."
      ]
    ],
    "cap": "Five illustrative inputs",
    "rows": [
      [
        "t",
        "ID",
        "Scaled xₜ"
      ],
      [
        "1",
        "243106",
        "(2, −2)"
      ],
      [
        "2",
        "239532",
        "(−2, 2)"
      ],
      [
        "3",
        "240970",
        "(−2, −2)"
      ],
      [
        "4",
        "243580",
        "(2, 2)"
      ],
      [
        "5",
        "240175",
        "(2, 2)"
      ]
    ],
    "insight": "The ID selects a row. A larger ID does not mean a larger embedding.",
    "notes": "In the real model, √3072 is about 55.43. We display vectors as tuples but treat them as columns in the board equations. For every row of this example the unscaled embedding equals the displayed vector divided by √2. Two toy rows happen to coincide. Row 5 is present to test the mask during parallel training.",
    "km": "លេខសម្គាល់ថូខិនជ្រើសរើសជួរដេកមួយពីតារាងវ៉ិចទ័រ។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "rms-step",
    "part": "Decoder",
    "title": "Rescale the input with RMSNorm",
    "question": "Why normalize before computing queries, keys and values?",
    "formula": "RMSNorm(x) = (1 + w) ⊙ x / √(mean(x²) + ε)",
    "lines": [
      [
        "Square the features",
        "For x₄ = (2, 2), the squares are (4, 4). Their mean is (4 + 4) / 2 = 4."
      ],
      [
        "Take the square root",
        "Use ε = 0 for these nonzero examples. The denominator is √4 = 2. SeaLLM uses ε = 0.000001."
      ],
      [
        "Apply a learned scale",
        "Set w = (0, 0) for this example. Each scale is 1, so u₄ = (2 / 2, 2 / 2) = (1, 1)."
      ]
    ],
    "cap": "Normalized inputs",
    "rows": [
      [
        "Position",
        "xₜ",
        "uₜ"
      ],
      [
        "1",
        "(2, −2)",
        "(1, −1)"
      ],
      [
        "2",
        "(−2, 2)",
        "(−1, 1)"
      ],
      [
        "3",
        "(−2, −2)",
        "(−1, −1)"
      ],
      [
        "4",
        "(2, 2)",
        "(1, 1)"
      ],
      [
        "5",
        "(2, 2)",
        "(1, 1)"
      ]
    ],
    "insight": "RMSNorm rescales features within one token. The symbol ⊙ means coordinate-by-coordinate multiplication.",
    "notes": "The root mean square measures the size of this vector. There is no mean subtraction. Epsilon protects the denominator for small inputs. Gemma parameterizes the scale as one plus a learned vector, with separate weights for each normalization. The residual stream still carries the original x₄.",
    "km": "យើងគណនាឫសការេនៃមធ្យមភាគការេ ហើយចែកតម្លៃនីមួយៗនឹងលទ្ធផលនេះ។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "qkv-step",
    "part": "Decoder",
    "title": "Build a query, a key and a value",
    "question": "What does each projection do with the same input u = (a, b)?",
    "formula": "q = W_Q u       k = W_K u       v = W_V u",
    "lines": [
      [
        "Query asks what to find",
        "Let q = (a + b, 0). For u₄ = (1, 1), the first row gives 1 × 1 + 1 × 1 = 2."
      ],
      [
        "Key describes a match",
        "Let k = ((a + b) / 2, 0). For position 4 this gives (1, 0)."
      ],
      [
        "Value carries content",
        "Let v = (2a, b). For position 4 this gives (2, 1). We will mix values using attention weights."
      ]
    ],
    "cap": "Before position rotation",
    "rows": [
      [
        "t",
        "q",
        "k",
        "v"
      ],
      [
        "1",
        "(0, 0)",
        "(0, 0)",
        "(2, −1)"
      ],
      [
        "2",
        "(0, 0)",
        "(0, 0)",
        "(−2, 1)"
      ],
      [
        "3",
        "(−2, 0)",
        "(−1, 0)",
        "(−2, −1)"
      ],
      [
        "4",
        "(2, 0)",
        "(1, 0)",
        "(2, 1)"
      ],
      [
        "5",
        "(2, 0)",
        "(1, 0)",
        "(2, 1)"
      ]
    ],
    "insight": "Each projection uses its own learned matrix. Our simple choices keep every product visible.",
    "notes": "The rows of W_Q are (1, 1) and (0, 0). W_K is half of W_Q. W_V has rows (2, 0) and (0, 1). Multiply each row by the same input column. For position 3, a and b are both −1, so the query is (−2, 0). In SeaLLM all 16 heads together project 3,072 input coordinates to 4,096 coordinates for each of Q, K and V.",
    "km": "Query ស្វែងរកព័ត៌មាន។ Key ជួយវាស់ភាពស៊ីគ្នា។ Value ផ្ទុកព័ត៌មានដែលត្រូវបូកបញ្ចូល។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "rope-step",
    "part": "Decoder",
    "title": "Rotate queries and keys by position",
    "question": "How does the position of a token affect its attention score?",
    "formula": "R(θ)(a, b) = (a cos θ − b sin θ, a sin θ + b cos θ)",
    "lines": [
      [
        "Choose a teaching angle",
        "Use θ = (t − 1) × 90° here. The fourth token has angle 270°, so cos θ = 0 and sin θ = −1."
      ],
      [
        "Rotate the query",
        "For (2, 0), the new coordinates are 2 × 0 − 0 × (−1) = 0 and 2 × (−1) + 0 × 0 = −2."
      ],
      [
        "Rotate each key",
        "At t = 4, (1, 0) becomes (0, −1). The third key rotates 180° from (−1, 0) to (1, 0)."
      ]
    ],
    "cap": "Keys after rotation",
    "rows": [
      [
        "t",
        "Angle",
        "Rotated key"
      ],
      [
        "1",
        "0°",
        "(0, 0)"
      ],
      [
        "2",
        "90°",
        "(0, 0)"
      ],
      [
        "3",
        "180°",
        "(1, 0)"
      ],
      [
        "4",
        "270°",
        "(0, −1)"
      ],
      [
        "5",
        "360°",
        "(1, 0)"
      ]
    ],
    "insight": "RoPE changes the query–key comparison by relative position. The value vectors stay unchanged.",
    "notes": "The quarter-turn schedule is a teaching choice. For a real head, each coordinate pair uses its own frequency. With zero-based position p and pair index i, the angle in radians is p / 10000^(2i / 256). Pair 0 at position 3 uses 3 radians. The dot product of two rotated vectors depends on the difference between their angles. From this point q and k denote rotated vectors.",
    "km": "RoPE បង្វិល Query និង Key តាមទីតាំង ដើម្បីឱ្យម៉ូដែលអាចប្រើព័ត៌មានអំពីចម្ងាយរវាងថូខិន។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "column-layout",
    "part": "Attention",
    "title": "Read the attention matrix by column",
    "question": "Why can the triangle on the board look different from the one in code?",
    "formula": "S = KᵀQ / √dₕ + T       A = softmax_columns(S)       Y = VA",
    "lines": [
      [
        "Label both axes",
        "Column t asks the question. Row j supplies a key. Entry (j, t) starts with the dot product kⱼᵀqₜ."
      ],
      [
        "Check the shapes",
        "Q, K and V each have 2 rows and 5 columns. KᵀQ is 5 × 5. Each column of A sums to 1."
      ],
      [
        "Multiply by V",
        "Multiplying (2 × 5) by (5 × 5) gives five output vectors of width 2. We follow column 4."
      ]
    ],
    "cap": "Mask T with queries across",
    "rows": [
      [
        "Key",
        "q₁",
        "q₂",
        "q₃",
        "q₄",
        "q₅"
      ],
      [
        "1",
        "0",
        "0",
        "0",
        "0",
        "0"
      ],
      [
        "2",
        "−∞",
        "0",
        "0",
        "0",
        "0"
      ],
      [
        "3",
        "−∞",
        "−∞",
        "0",
        "0",
        "0"
      ],
      [
        "4",
        "−∞",
        "−∞",
        "−∞",
        "0",
        "0"
      ],
      [
        "5",
        "−∞",
        "−∞",
        "−∞",
        "−∞",
        "0"
      ]
    ],
    "insight": "With tokens in rows, transpose the layout and use row softmax on QKᵀ / √dₕ + Tᵀ, then multiply by V.",
    "notes": "The photos show Y = V times the weights. We use that column convention consistently and make the axes explicit. Some symbols on the board are faint. If QᵀK is written with tokens in columns, queries index rows. Transpose that score matrix before using it in the column formula. The causal rule is invariant. A key j is allowed exactly when j ≤ t.",
    "km": "អានជួរឈរទីបួនពីលើចុះក្រោម។ ទីតាំងទីប្រាំនៅពេលអនាគត ដូច្នេះត្រូវបិទវា។",
    "refs": "attentionMath,code",
    "label": "Classroom notation",
    "focus": -1
  },
  {
    "key": "dot-step",
    "part": "Attention",
    "title": "Score the match at position four",
    "question": "Which keys match q₄ = (0, −2) after the rotation?",
    "formula": "sⱼ₄ = (kⱼ · q₄) / √dₕ + Tⱼ₄",
    "lines": [
      [
        "Multiply matching coordinates",
        "Key 4 is (0, −1). The dot product is 0 × 0 + (−1) × (−2) = 2. Key 3 gives 1 × 0 + 0 × (−2) = 0."
      ],
      [
        "Scale the score",
        "The example uses √2. The fourth score is 2 / √2 ≈ 1.4142. A real head divides by √256 = 16."
      ],
      [
        "Apply the mask",
        "Add 0 for keys 1–4. Add −∞ for key 5, so its score becomes −∞ even if its raw match is large."
      ]
    ],
    "cap": "Column 4 of the scores",
    "rows": [
      [
        "Key",
        "Dot",
        "Mask",
        "Score"
      ],
      [
        "1",
        "0",
        "0",
        "0"
      ],
      [
        "2",
        "0",
        "0",
        "0"
      ],
      [
        "3",
        "0",
        "0",
        "0"
      ],
      [
        "4",
        "2",
        "0",
        "1.4142"
      ],
      [
        "5",
        "0",
        "−∞",
        "−∞"
      ]
    ],
    "insight": "A raw score of zero can receive attention. Only the masked score gives exactly zero weight here.",
    "notes": "With more dimensions, the sum of products can grow in scale. Dividing by the square root of the head width limits extreme scores before softmax. This is a fixed divisor, distinct from the number of visible tokens. Ask what would happen to a fifth raw score of 100. The mask still removes it.",
    "km": "ពិន្ទុសូន្យនៅតែអាចទទួលទម្ងន់។ ពិន្ទុដកអនន្តទទួលទម្ងន់សូន្យ។",
    "refs": "attentionMath,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "weight-step",
    "part": "Attention",
    "title": "Turn the scores into weights",
    "question": "How much information should each position contribute?",
    "formula": "αⱼ⁴ = exp(sⱼ₄) / Σᵢ exp(sᵢ₄)",
    "lines": [
      [
        "Exponentiate",
        "Each zero becomes 1. The fourth score gives exp(√2) ≈ 4.1133. The masked score gives 0."
      ],
      [
        "Add the results",
        "The common denominator is 1 + 1 + 1 + 4.1133 + 0 = 7.1133."
      ],
      [
        "Divide and check",
        "Each earlier key gets 1 / 7.1133 ≈ 0.1406. Key 4 gets 4.1133 / 7.1133 ≈ 0.5783."
      ]
    ],
    "cap": "Attention over positions",
    "rows": [
      [
        "Key 1",
        "14.06%"
      ],
      [
        "Key 2",
        "14.06%"
      ],
      [
        "Key 3",
        "14.06%"
      ],
      [
        "Key 4",
        "57.83%"
      ],
      [
        "Key 5",
        "0%"
      ]
    ],
    "insight": "These weights sum to 1 before rounding. They tell us how much each input position contributes.",
    "notes": "The superscript 4 names the query position. It is not a fourth power. Check that three times 0.14058271 plus 0.57825188 is approximately one. Softmax can also subtract the maximum score first to avoid overflow. Later we apply the same function to a different axis, the vocabulary.",
    "km": "ទម្ងន់ទាំងអស់របស់ Query មួយបូកគ្នាស្មើ ១។ ថូខិនទីប្រាំមានទម្ងន់សូន្យ។",
    "refs": "attentionMath,code",
    "label": "Worked example",
    "focus": 3
  },
  {
    "key": "values-step",
    "part": "Attention",
    "title": "Mix the values one coordinate at a time",
    "question": "What information reaches the fourth position?",
    "formula": "y₄ = α₁⁴v₁ + α₂⁴v₂ + α₃⁴v₃ + α₄⁴v₄ + α₅⁴v₅",
    "lines": [
      [
        "Multiply each value",
        "Key 4 contributes 0.57825 × (2, 1) ≈ (1.15650, 0.57825). Key 5 contributes (0, 0)."
      ],
      [
        "Add the first coordinates",
        "0.28117 − 0.28117 − 0.28117 + 1.15650 ≈ 0.87534 using full precision."
      ],
      [
        "Add the second coordinates",
        "−0.14058 + 0.14058 − 0.14058 + 0.57825 ≈ 0.43767. Together these give y₄."
      ]
    ],
    "cap": "Contribution to y₄",
    "rows": [
      [
        "j",
        "vⱼ",
        "First",
        "Second"
      ],
      [
        "1",
        "(2, −1)",
        "0.2812",
        "−0.1406"
      ],
      [
        "2",
        "(−2, 1)",
        "−0.2812",
        "0.1406"
      ],
      [
        "3",
        "(−2, −1)",
        "−0.2812",
        "−0.1406"
      ],
      [
        "4",
        "(2, 1)",
        "1.1565",
        "0.5783"
      ],
      [
        "5",
        "(2, 1)",
        "0",
        "0"
      ]
    ],
    "insight": "The head returns y₄ ≈ (0.87534, 0.43767). Each feature has its own weighted sum.",
    "notes": "This is the expanded version of Y = VA from the board. All five terms are shown so the zero is visible. Multiplication by 0 removes the target vector even if its features are large. The visible values can have negative coordinates, so the weighted output can be smaller than the largest contribution. All later arithmetic uses unrounded numbers.",
    "km": "គុណវ៉ិចទ័រ Value នីមួយៗនឹងទម្ងន់របស់វា រួចបូកតាមសមាសធាតុ។",
    "refs": "attentionMath,code",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "residual-step",
    "part": "Decoder",
    "title": "Add the attention result back",
    "question": "How do several heads fit into one decoder block?",
    "formula": "r₄ = x₄ + Wₒ concat(head₁, …, headₕ)",
    "lines": [
      [
        "Join the heads",
        "SeaLLM concatenates 16 vectors of width 256. This creates 16 × 256 = 4,096 features."
      ],
      [
        "Project to the input width",
        "The output matrix maps 4,096 features back to 3,072. With one small head, use the identity matrix."
      ],
      [
        "Add the saved input",
        "(2, 2) + (0.87534, 0.43767) gives the updated state r₄ ≈ (2.87534, 2.43767)."
      ]
    ],
    "cap": "First residual addition",
    "rows": [
      [
        "Vector",
        "First",
        "Second"
      ],
      [
        "Input x₄",
        "2",
        "2"
      ],
      [
        "Attention",
        "0.87534",
        "0.43767"
      ],
      [
        "Sum r₄",
        "2.87534",
        "2.43767"
      ]
    ],
    "insight": "The skip connection carries the original features forward while attention adds context.",
    "notes": "Concatenation places head vectors side by side. The output projection can mix information from different heads. Residual addition requires equal dimensions. The attention projection Wₒ here is different from the vocabulary scoring matrix W₀ in the classroom output equation. The subscript o means attention output.",
    "km": "យើងបូកលទ្ធផល Attention ទៅនឹងវ៉ិចទ័រដើម ដើម្បីរក្សាព័ត៌មានដើម។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 3
  },
  {
    "key": "gate-step",
    "part": "Decoder",
    "title": "Compute the feed-forward gate",
    "question": "How does a block change features within one position?",
    "formula": "F(n) = W_down [ GELU(W_gate n) ⊙ (W_up n) ]",
    "lines": [
      [
        "Normalize again",
        "RMS(r₄) ≈ 2.66550. Divide both coordinates by it to get n ≈ (1.07872, 0.91453)."
      ],
      [
        "Calculate two branches",
        "Choose gate row (1, 0) and up row (0, 2). The gate input is 1.07872. The up branch gives 1.82905."
      ],
      [
        "Gate and project down",
        "GELU(1.07872) ≈ 0.92714. Multiply by 1.82905 to get 1.69578. A column (1, −1) maps it back to two features."
      ]
    ],
    "cap": "One intermediate channel",
    "rows": [
      [
        "Operation",
        "Result"
      ],
      [
        "Gate input g",
        "1.07872"
      ],
      [
        "GELU(g)",
        "0.92714"
      ],
      [
        "Up branch",
        "1.82905"
      ],
      [
        "Product",
        "1.69578"
      ],
      [
        "Down",
        "(1.69578, −1.69578)"
      ]
    ],
    "insight": "The real feed-forward layer expands 3,072 features to 24,576, then returns to 3,072.",
    "notes": "The example uses the tanh approximation GELU(g) = 0.5g × [1 + tanh(√(2/π) × (g + 0.044715g³))]. Cube g, multiply by 0.044715, add g, and scale by √(2/π). Apply tanh, add one and multiply by half of g. The gate modulates the up branch separately in each channel. Unlike attention, this step processes each position independently.",
    "km": "សាខាមួយបង្កើតតម្លៃ ហើយសាខាមួយទៀតគ្រប់គ្រងថាតម្លៃប៉ុន្មានត្រូវឆ្លងកាត់។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "state-step",
    "part": "Decoder",
    "title": "Finish the block and recover z₄",
    "question": "Which vector reaches the vocabulary output layer?",
    "formula": "h₄ = r₄ + F(n)       z₄ = RMSNorm(h₄)",
    "lines": [
      [
        "Add the second residual",
        "2.87534 + 1.69578 ≈ 4.57112. The other component is 2.43767 − 1.69578 ≈ 0.74189."
      ],
      [
        "Repeat the block",
        "Our one-block model stops here. SeaLLM sends the updated state through 27 further blocks with their own weights."
      ],
      [
        "Apply the final RMSNorm",
        "Divide the two example features by their RMS, about 3.27456. The result is z₄ ≈ (1.39595, 0.22656)."
      ]
    ],
    "cap": "From r₄ to z₄",
    "rows": [
      [
        "State",
        "First",
        "Second"
      ],
      [
        "r₄",
        "2.87534",
        "2.43767"
      ],
      [
        "F(n)",
        "1.69578",
        "−1.69578"
      ],
      [
        "h₄",
        "4.57112",
        "0.74189"
      ],
      [
        "z₄",
        "1.39595",
        "0.22656"
      ]
    ],
    "insight": "The classroom symbol z₄ now represents the final state after the visible prefix ខ្មែ.",
    "notes": "The RMS value is the square root of the mean of 4.57112 squared and 0.74189 squared. In the full architecture the final normalization follows the entire stack. Do not insert an extra final norm between blocks. Each real token keeps 3,072 coordinates throughout the residual stream.",
    "km": "បន្ទាប់ពីប្លុកចុងក្រោយ យើងធ្វើ RMSNorm ម្តងទៀត មុននឹងគណនាពិន្ទុ។",
    "refs": "code,config",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "logit-step",
    "part": "Prediction",
    "title": "Score three possible Khmer endings",
    "question": "How does z₄ turn into one score for each candidate?",
    "formula": "ℓ = W₀ z₄ + b       ℓᵢ = gᵢ · z₄ + bᵢ",
    "lines": [
      [
        "Build a small output layer",
        "Use three candidate rows gᵢ and zero biases. Each row has two features, matching z₄."
      ],
      [
        "Score the target រ",
        "Use row (1, 1). Compute 1 × 1.39595 + 1 × 0.22656 + 0 ≈ 1.62251."
      ],
      [
        "Score the other candidates",
        "The row for ក keeps the second feature. The row for ម negates the first feature."
      ]
    ],
    "cap": "Illustrative output rows",
    "rows": [
      [
        "Token",
        "Row gᵢ",
        "Logit"
      ],
      [
        "រ",
        "(1, 1)",
        "1.62251"
      ],
      [
        "ក",
        "(0, 1)",
        "0.22656"
      ],
      [
        "ម",
        "(−1, 0)",
        "−1.39595"
      ]
    ],
    "insight": "SeaLLM scores all 256,000 tokens using its shared embedding table E. Its output equation is ℓ = E z₄.",
    "notes": "The board gives the general affine map. Here W₀ is the matrix with candidate vectors as rows. In this teaching calculation we deliberately choose separate output rows. The released Gemma architecture ties the output weights to the input table and has no output bias. A logit can be negative and has no probability interpretation until normalization.",
    "km": "ថូខិននីមួយៗទទួលបានពិន្ទុមួយ។ ពិន្ទុទាំងនេះអាចមានតម្លៃអវិជ្ជមាន។",
    "refs": "config,code,run",
    "label": "Worked example",
    "focus": 1
  },
  {
    "key": "probability-step",
    "part": "Prediction",
    "title": "Convert logits to probabilities",
    "question": "How likely is រ among our three teaching candidates?",
    "formula": "pᵢ = exp(ℓᵢ − m) / Σⱼ exp(ℓⱼ − m)       m = max(ℓ)",
    "lines": [
      [
        "Shift by the largest logit",
        "Subtract 1.62251 from every score. This gives (0, −1.39595, −3.01846) and keeps the same probabilities."
      ],
      [
        "Exponentiate and sum",
        "The three weights are about 1, 0.24760 and 0.04888. Their sum is about 1.29647."
      ],
      [
        "Divide each weight by the sum",
        "For រ, compute 1 / 1.29647 ≈ 0.77132. The other two probabilities are 0.19098 and 0.03770."
      ]
    ],
    "cap": "Example vocabulary softmax",
    "rows": [
      [
        "រ",
        "77.13%"
      ],
      [
        "ក",
        "19.10%"
      ],
      [
        "ម",
        "3.77%"
      ]
    ],
    "insight": "Attention softmax chooses how to mix positions. Output softmax assigns probability to token IDs.",
    "notes": "Subtracting the same maximum cancels a shared exponential factor. It also makes overflow less likely. Ask students to add the percentages. A distribution over three choices cannot be interpreted as the real 256,000-way SeaLLM prediction. This demonstration only explains the operation.",
    "km": "Softmax បម្លែងពិន្ទុទៅជាប្រូបាប៊ីលីតេ ដែលបូកគ្នាស្មើ ១។",
    "refs": "code,lossMath",
    "label": "Worked example",
    "focus": 0
  },
  {
    "key": "generation-step",
    "part": "Prediction",
    "title": "Choose a token and continue",
    "question": "What happens after the probability distribution is ready?",
    "formula": "Greedy choice = argmaxᵢ pᵢ",
    "lines": [
      [
        "Compare the options",
        "Greedy decoding selects the largest probability. In our example, 0.77132 is highest, so we choose រ."
      ],
      [
        "Append the chosen ID",
        "Add ID 240175 to the four-token prefix and decode the five IDs together. The result is ខ្មែរ."
      ],
      [
        "Form the next input",
        "The new last position can now use all five pieces. Repeat until a stop token or length limit is reached."
      ]
    ],
    "cap": "Example decoding",
    "rows": [
      [
        "Stage",
        "Text or ID"
      ],
      [
        "Prefix",
        "ខ្មែ"
      ],
      [
        "Selected ID",
        "240175"
      ],
      [
        "Added piece",
        "រ"
      ],
      [
        "Decoded word",
        "ខ្មែរ"
      ]
    ],
    "insight": "During generation the model chooses the next token. During training the text supplies the correct token.",
    "notes": "Sampling would draw from the distribution, so it might choose a lower-probability option. Greedy selection is deterministic for a unique maximum. Completing a word does not automatically stop a language model. The end-of-sequence token or a generation limit can stop the process. A real model can reuse earlier key and value projections in a cache.",
    "km": "បន្ថែមអក្សរ រ ទៅខាងចុង រួចយើងបានពាក្យ ខ្មែរ។",
    "refs": "run,code",
    "label": "Worked example",
    "focus": 4
  },
  {
    "key": "target-step",
    "part": "Training",
    "title": "Read the loss for the correct answer",
    "question": "How does the known target រ grade the prediction?",
    "formula": "L₄ = −Σᵢ cᵢ ln(pᵢ) = −ln p₄(រ)",
    "lines": [
      [
        "Mark the correct token",
        "In the order រ, ក, ម the one-hot target is c = (1, 0, 0). Only the correct entry has value 1."
      ],
      [
        "Select its probability",
        "The terms for ក and ម vanish. We keep −1 × ln(0.771322…) ≈ 0.25965."
      ],
      [
        "Compare a weaker prediction",
        "If the correct token received 0.20, the loss would be −ln(0.20) ≈ 1.60944. Greater confidence in the right answer lowers loss."
      ]
    ],
    "cap": "Contribution to cross-entropy",
    "rows": [
      [
        "Token",
        "cᵢ",
        "pᵢ",
        "Loss"
      ],
      [
        "រ",
        "1",
        "0.77132",
        "0.25965"
      ],
      [
        "ក",
        "0",
        "0.19098",
        "0"
      ],
      [
        "ម",
        "0",
        "0.03770",
        "0"
      ]
    ],
    "insight": "The target index comes from the next token in the text, even when the model’s top guess is wrong.",
    "notes": "The board uses −log p for the correct vocabulary index. Here we use the natural logarithm, so units are nats. This is a simplified three-candidate cross-entropy. In code, a loss function can take the logits and target index directly and evaluate log-softmax internally. Avoid applying softmax twice.",
    "km": "យើងយកប្រូបាប៊ីលីតេរបស់ថូខិនត្រឹមត្រូវមកគណនា Loss។",
    "refs": "loss,lossMath",
    "label": "Worked example",
    "focus": 1
  },
  {
    "key": "sequence-loss",
    "part": "Training",
    "title": "Add the losses across the word",
    "question": "How does the board’s sum become one training number?",
    "formula": "L = Σₜ [−ln pₜ(wₜ₊₁)]       mean loss = L / N",
    "lines": [
      [
        "Collect the target probabilities",
        "Use 0.50, 0.25 and 0.80 as extra teaching values for positions 1–3. Keep our computed fourth value."
      ],
      [
        "Add four negative logs",
        "0.69315 + 1.38629 + 0.22314 + 0.25965 ≈ 2.56223. Each term grades a different next token."
      ],
      [
        "Divide by scored targets",
        "Here N = 4. The mean loss is 2.56223 / 4 ≈ 0.64056. The coeng-to-ម transition contributes the most."
      ]
    ],
    "cap": "Four illustrative targets",
    "rows": [
      [
        "t",
        "Next",
        "p",
        "−ln p"
      ],
      [
        "1",
        "◌្",
        "0.50",
        "0.69315"
      ],
      [
        "2",
        "ម",
        "0.25",
        "1.38629"
      ],
      [
        "3",
        "◌ែ",
        "0.80",
        "0.22314"
      ],
      [
        "4",
        "រ",
        "0.77132",
        "0.25965"
      ]
    ],
    "insight": "Count the labels included in the objective. Padding and ignored labels do not enter the mean.",
    "notes": "The first three probabilities are independent examples for showing the sum, not outputs from the fourth-position calculation. The sum of negative logarithms is the negative logarithm of the product of the conditional probabilities. Ask why we divide by four rather than five. Only four next-token labels are available.",
    "km": "មានថូខិនប្រាំ ប៉ុន្តែមានគោលដៅបួន។ ដូច្នេះយើងចែកផលបូក Loss នឹងបួន។",
    "refs": "loss,lossMath",
    "label": "Illustrative labels",
    "focus": 2
  },
  {
    "key": "gradient-step",
    "part": "Training",
    "title": "Take one gradient step",
    "question": "How can a training update make the correct token more likely?",
    "formula": "∂L / ∂ℓᵢ = pᵢ − cᵢ       ℓᵢ(new) = ℓᵢ − η(pᵢ − cᵢ)",
    "lines": [
      [
        "Compute the gradient",
        "Subtract (1, 0, 0) from the three probabilities. The target gradient is 0.77132 − 1 = −0.22868."
      ],
      [
        "Use learning rate η = 0.5",
        "For រ, calculate 1.62251 − 0.5 × (−0.22868) ≈ 1.73685. The other two logits decrease."
      ],
      [
        "Recompute the probability",
        "Softmax now gives រ about 0.80417. Its loss drops from 0.25965 to 0.21794."
      ]
    ],
    "cap": "One direct logit update",
    "rows": [
      [
        "Token",
        "Gradient",
        "New logit"
      ],
      [
        "រ",
        "−0.22868",
        "1.73685"
      ],
      [
        "ក",
        "0.19098",
        "0.13107"
      ],
      [
        "ម",
        "0.03770",
        "−1.41480"
      ]
    ],
    "insight": "This demo changes three scores directly. Full training backpropagates through the network to update weights.",
    "notes": "Write the loss as log(sum(exp(logits))) minus the target logit. Differentiating the first term gives softmax. Differentiating the second subtracts 1 for the target. For an untied output row the gradient is (pᵢ − cᵢ) times z₄. The chain rule propagates this signal through earlier layers. The learning rate and update here are classroom choices.",
    "km": "ពិន្ទុរបស់ រ កើនឡើង ហើយ Loss ថយចុះ បន្ទាប់ពីការកែតម្រូវមួយជំហាន។",
    "refs": "demoCode,lossMath",
    "label": "Training simulation",
    "focus": 1
  },
  {
    "key": "sft-step",
    "part": "Training",
    "title": "Which tokens count during fine-tuning?",
    "question": "A student asks for the Khmer translation of “Khmer”. What should the model learn?",
    "formula": "L = Σₜ mₜ Lₜ / Σₜ mₜ       mₜ ∈ {0, 1}",
    "lines": [
      [
        "Give the prompt as context",
        "Use “Write Khmer in Khmer script” as the prompt and ខ្មែរ as the answer. We omit chat formatting here."
      ],
      [
        "Score only the answer",
        "Assign 0 to prompt targets and 1 to each answer target. The final prompt state predicts the first answer piece ខ."
      ],
      [
        "Average over five labels",
        "If the first answer piece costs 0.40 and the remaining four cost 2.56223, the mean is 2.96223 / 5 ≈ 0.59245."
      ]
    ],
    "cap": "Example loss mask",
    "rows": [
      [
        "Target group",
        "Mask",
        "Counted"
      ],
      [
        "Prompt",
        "0",
        "0"
      ],
      [
        "First ខ",
        "1",
        "1"
      ],
      [
        "Other pieces",
        "1",
        "4"
      ],
      [
        "Total",
        "",
        "5"
      ]
    ],
    "insight": "The causal mask controls what a query sees. The loss mask controls which answers receive a grade.",
    "notes": "In an implementation, ignored prompt labels may use an ignore index such as −100. Those prompt tokens still affect the answer through attention. The new first answer loss is illustrative. We reuse four example losses for arithmetic. A real prompt changes the conditional probabilities. A chat template may add boundary or end tokens.",
    "km": "ម៉ូដែលអានសំណួរជាបរិបទ ប៉ុន្តែយើងគណនា Loss លើផ្នែកចម្លើយប៉ុណ្ណោះក្នុងឧទាហរណ៍នេះ។",
    "refs": "loss,paper",
    "label": "Fine-tuning example",
    "focus": 3
  },
  {
    "key": "preference-step",
    "part": "Training",
    "title": "Compare two answers to one prompt",
    "question": "How does direct preference optimization (DPO) use a chosen and a rejected answer?",
    "formula": "Δ = ln(π₊ / π₋) − ln(ref₊ / ref₋)       L = ln(1 + exp(−βΔ))",
    "lines": [
      [
        "Rank two answers",
        "For “Write Khmer in Khmer script”, prefer ខ្មែរ over the incomplete ខ្មែ. Score whole answers under the same prompt."
      ],
      [
        "Compare with a reference",
        "Suppose the model favors the chosen answer 3 to 1 and the reference favors it 2 to 1. Then Δ = ln(3 / 2) ≈ 0.40547."
      ],
      [
        "Compute the pair loss",
        "Choose β = 1 for illustration. The loss is ln(1 + 2 / 3) ≈ 0.51083. Equal odds ratios would give ln 2 ≈ 0.69315."
      ]
    ],
    "cap": "Illustrative sequence scores",
    "rows": [
      [
        "Answer",
        "Model π",
        "Reference"
      ],
      [
        "ខ្មែរ  (+)",
        "0.30",
        "0.20"
      ],
      [
        "ខ្មែ  (−)",
        "0.10",
        "0.10"
      ],
      [
        "Ratio",
        "3",
        "2"
      ]
    ],
    "insight": "DPO rewards increased preference for the chosen answer relative to a fixed reference model.",
    "notes": "This extends the class material to the training discussion in the project. Each number is a conditional probability of a complete answer including its stopping boundary. Other answers can take the remaining probability mass. Compute sequence log probabilities by summing token log probabilities. Beta controls the scale. These odds and beta are invented for teaching.",
    "km": "យើងប្រៀបធៀបចម្លើយពីរ ហើយបង្រៀនម៉ូដែលឱ្យផ្តល់អាទិភាពដល់ចម្លើយដែលបានជ្រើស។",
    "refs": "paper,dpo",
    "label": "Preference example",
    "focus": 1
  },
  {
    "key": "parameter-step",
    "part": "Evidence",
    "title": "Rebuild the parameter total",
    "question": "Where does the count of 8,537,680,896 unique weights come from?",
    "formula": "Total = Vd + 28 × (4dh + 3df + 2d) + d",
    "lines": [
      [
        "Count shared embeddings once",
        "V = 256,000 and d = 3,072. The same table handles lookup and scoring. Vd = 786,432,000."
      ],
      [
        "Build one block",
        "With h = 4,096 and f = 24,576, add four attention projections, three feed-forward matrices and two norm vectors."
      ],
      [
        "Repeat and finish",
        "28 × 276,830,208 = 7,751,245,824. Add the embedding and 3,072 final norm weights to get the total."
      ]
    ],
    "cap": "Weights per block",
    "rows": [
      [
        "Component",
        "Rule",
        "Weights"
      ],
      [
        "Attention",
        "4dh",
        "50,331,648"
      ],
      [
        "MLP",
        "3df",
        "226,492,416"
      ],
      [
        "Norms",
        "2d",
        "6,144"
      ],
      [
        "Block",
        "Sum",
        "276,830,208"
      ]
    ],
    "insight": "Cross-check the count with storage. The checkpoint lists 17,075,361,792 bytes at two bytes per weight.",
    "notes": "In this formula h is total attention projection width, not head count. It equals 16 × 256. Q, K and V each map d to h, and the attention output maps h to d. The two MLP input branches and one output branch contribute three products d times f. The projections have no biases. The 7B name is the model family label.",
    "km": "រាប់តារាងវ៉ិចទ័រតែម្តង ព្រោះផ្នែកបញ្ចូលនិងផ្នែកបញ្ចេញប្រើទម្ងន់រួមគ្នា។",
    "refs": "config,code,weights",
    "label": "Model calculation",
    "focus": 4
  },
  {
    "key": "article-step",
    "part": "Evidence",
    "title": "Read the Khmer results carefully",
    "question": "Why do the token ratio and median article ratio differ?",
    "formula": "Ratio of totals = 8,095 / 1,530 ≈ 5.29",
    "lines": [
      [
        "Match the texts",
        "Use the same 30 UDHR articles per language. Normalize to NFC, remove headings and encode each article separately."
      ],
      [
        "Compare two summaries",
        "Article 1 gives 187 / 32 ≈ 5.84. Sorting all 30 paired ratios gives a median of 5.37. Longer English articles weigh more in the total ratio."
      ],
      [
        "Calculate the spread",
        "The Khmer mean is 8,095 / 30 ≈ 269.83. Sum the squared deviations from the mean, divide by 29 and take the square root."
      ]
    ],
    "cap": "Khmer article statistics",
    "rows": [
      [
        "Statistic",
        "Calculation",
        "Value"
      ],
      [
        "Mean",
        "8,095 / 30",
        "269.83"
      ],
      [
        "Median",
        "(238 + 239) / 2",
        "238.50"
      ],
      [
        "Variance",
        "764,882.17 / 29",
        "26,375.25"
      ],
      [
        "Sample SD",
        "√26,375.25",
        "162.40"
      ]
    ],
    "insight": "The 5.29× result measures token use in these translations. Answer quality needs a separate evaluation.",
    "notes": "For article 1 the difference is 187 − 269.8333 = −82.8333. Square it and repeat for the other 29 articles. The sum is approximately 764,882.17. Use n − 1 for the sample variance used here. The median count is distinct from the median of ratios. For the latter, divide each Khmer article count by its English counterpart before sorting. Translation length and word choice affect all these ratios.",
    "km": "លទ្ធផល ៥,២៩ ដង បង្ហាញពីចំនួនថូខិនក្នុងអត្ថបទទាំងនេះ។ វាមិនអាចប្រាប់ពីគុណភាពចម្លើយបានទេ។",
    "refs": "articleCounts,run,spreadMath",
    "label": "Measured results",
    "focus": 4
  }
];
