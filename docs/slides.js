import { study } from './presentation-data.js';

const find = selector => document.querySelector(selector);
const slideList = Array.from(document.querySelectorAll('.slide'));
const jump = find('#slide-jump');
const repo = 'https://github.com/unbu-man/NLP-Project';
const model = 'https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5';
const source = {
  card: ['Model card', model],
  config: ['Model dimensions (config.json)', `${model}/blob/main/config.json`],
  code: ['Gemma model code', 'https://github.com/huggingface/transformers/blob/main/src/transformers/models/gemma/modeling_gemma.py'],
  paper: ['Nguyen et al. (2024), arXiv:2312.00738v2', 'https://arxiv.org/pdf/2312.00738v2'],
  gemma: ['Gemma report', 'https://arxiv.org/html/2403.08295v4'],
  circuits: ['Transformer Circuits', 'https://transformer-circuits.pub/2021/framework/index.html'],
  attentionMath: ['Attention formula (Vaswani et al., §3.2)', 'https://arxiv.org/pdf/1706.03762#page=4'],
  weights: ['Checkpoint size (index file)', `${model}/blob/main/model.safetensors.index.json`],
  tokenizer: ['Tokenizer file used in the study', `${model}/blob/5d4c0d04ed7bb32857114a2a61878997d1b7858c/tokenizer.json`],
  udhr: ['UDHR texts (XML)', 'https://www.azcunadynamics.com/udhr'],
  run: ['Results from our run', `${repo}/tree/main/results`],
  articleCounts: ['Token counts by article (CSV)', `${repo}/blob/main/results/udhr_by_article.csv`],
  studyCode: ['Tokenizer study code', `${repo}/blob/main/experiment/tokenizer_study.py`],
  demoCode: ['Demo code', `${repo}/blob/main/docs/slides.js`],
  lossMath: ['Cross-entropy formula (PyTorch)', 'https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html'],
  spreadMath: ['Sample standard deviation (NIST)', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm'],
  loss: ['Causal language-model loss (Transformers)', 'https://github.com/huggingface/transformers/blob/main/src/transformers/loss/loss_utils.py'],
};
const speaker = {
  intro: 'Before I explain the model, take a look at the Khmer word on the right. How many tokens would you guess it takes? I’ll show the answer in the demo, then compare Khmer and English on the same set of articles.',
  'math-foundations': 'The embedding gives each token a vector. Matrix multiplication creates queries, keys, and values. Attention uses the queries and keys to decide how to mix the values. Work through the weighted sum at the bottom, then open the model configuration to see how large these vectors are in SeaLLM.',
  'architecture-specs': 'SeaLLM v2.5 uses the Gemma 7B decoder architecture. Every block has the same design and its own weights. A head is 256 dimensions wide, so concatenating 16 head outputs gives 4,096. The attention output projection maps that back to the model width of 3,072. The input and output share the embedding table. The parameter count counts that table once and agrees with the checkpoint index.',
  architecture: 'The embedding table has one row for each token ID in the vocabulary. The hidden-state matrix has one row for each position in our input. I’ll point to the highlighted entry, which is feature three of the second token.',
  block: 'First, normalize the input, gather context with attention, and add that update back. Then normalize again, transform the features, and add that update back too. I’ll show how the result goes into the next block.',
  'architecture-workflow': 'Follow the diagram from left to right. The tokenizer gives five IDs for this example. The embedding table gives one vector per ID. Each decoder block updates those vectors and keeps their shape. After the last block, we score the vocabulary from the last position, then apply softmax. The same matrix serves as the input embedding table and the output projection.',
  'decoder-workflow': 'Watch the full sequence of operations repeat for every decoder block. When a block finishes, its updated hidden states become the input to the next block. The first block runs more slowly so you can read the steps. After block 28 completes, the final RMSNorm takes its output and the model scores the next tokens.',
  attention: 'The projections produce 16 heads with 256 features each. I’ll choose the second token in the small demo. The third token gets zero weight because the causal mask hides future positions.',
  rope: 'RoPE rotates queries and keys before we compare them. The rotation depends on the position and on the pair of features. This gives the attention score a way to reflect how far apart tokens are.',
  rmsnorm: 'For one token, square the features, average them, and take a square root after adding epsilon. Divide each feature by that denominator, then apply its learned scale.',
  'feed-forward': 'Both branches read the same normalized token vector. GELU acts on the gate branch, and we multiply that branch by the up branch element by element. The down-projection returns the result to the model width.',
  output: 'After the last block and final normalization, each vocabulary row gives a score for the last position’s vector. We use the same rows that we used to look up token embeddings.',
  parameters: 'I’ll start with one decoder block. The attention has four weight matrices, the feed-forward network has three, and the block has two RMSNorm layers. I multiply that block total by 28, then add the shared embedding and final RMSNorm. The checkpoint gives the same total when I divide its weight bytes by two.',
  training: 'The team started with Gemma and continued training on regional text, including Khmer. They then trained it to follow instructions and used preferences between answers. The sources describe those stages, but they leave the optimizer for this checkpoint unspecified.',
  loss: 'Here p-target is the probability of the correct token. The demo starts with its initial scores, uses softmax to turn them into probabilities, then updates the scores once per epoch. I can reset and change the learning rate to compare the curves.',
  vocabulary: 'We found 88 entries with a Khmer character in them. We counted scripts because several languages use the same pieces. For instance, a Latin entry can appear in both English and Indonesian.',
  tokenizer: 'Here’s the word from the first slide. It uses five tokens. Notice that the coeng and the vowel sign get their own pieces. I’ll try a longer Khmer phrase next, and then an English phrase.',
  udhr: 'I’ll start with all 30 articles. The bars show how many tokens the tokenizer used for each version. Now I’ll pick Article 1 so we can compare the translations for just that article.',
  statistics: 'I divided the Khmer count by the English count for each matching article. The median was 5.37. The 5.29 from the previous slide came from dividing the two language totals across all 30 articles.',
  conclusion: 'In this test, Khmer took about five times as many tokens as English. The first word we tried showed how that can happen when letters and marks split into separate pieces. To find out how well SeaLLM answers in Khmer, I’d need a separate test.',
  appendix: 'The appendix has all 88 entries we found. I can search for a token ID from the demo and show exactly which Unicode characters are in that piece.',
};

function el(tag, value, className) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
}
slideList.forEach((slide, index) => {
  jump.add(new Option(`${index + 1}. ${slide.dataset.title}`, slide.id));
  const sources = el('div', undefined, 'sources');
  sources.append(el('strong', 'Sources'));
  for (const key of slide.dataset.sources.split(',')) {
    const [label, href] = source[key];
    const link = el('a', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    sources.append(link);
  }
  slide.append(sources);
});

const workflowFrame = find('#decoder-workflow-frame');
let index = 0;
function show(target) {
  const next = Math.max(0, Math.min(slideList.length - 1, target));
  const changed = next !== index;
  index = next;
  slideList.forEach((slide, i) => { slide.hidden = i !== index; });
  const active = slideList[index];
  if (active.id === 'decoder-workflow') {
    if (!workflowFrame.hasAttribute('src')) workflowFrame.src = workflowFrame.dataset.src;
  } else if (workflowFrame.hasAttribute('src')) {
    workflowFrame.removeAttribute('src');
  }
  jump.value = active.id;
  find('#prev').disabled = index === 0;
  find('#next').disabled = index === slideList.length - 1;
  find('#position').textContent = `${index + 1} / ${slideList.length}`;
  find('#progress-bar').style.width = `${(index + 1) / slideList.length * 100}%`;
  find('#notes-text').textContent = speaker[active.id];
  if (changed) window.scrollTo(0, 0);
}
function go(target) {
  if (target < 0 || target >= slideList.length) return;
  history.pushState(null, '', `#${slideList[target].id}`);
  show(target);
}
function fromHash() {
  show(Math.max(0, slideList.findIndex(slide => `#${slide.id}` === location.hash)));
}
find('#prev').addEventListener('click', () => go(index - 1));
find('#next').addEventListener('click', () => go(index + 1));
jump.addEventListener('change', () => go(jump.selectedIndex));
window.addEventListener('hashchange', fromHash);
window.addEventListener('popstate', fromHash);
find('#notes-button').addEventListener('click', () => {
  const panel = find('#presenter-notes');
  panel.hidden = !panel.hidden;
  find('#notes-button').setAttribute('aria-expanded', String(!panel.hidden));
  if (!panel.hidden) panel.scrollIntoView({ block: 'nearest' });
});
const fullscreen = find('#fullscreen');
if (!document.documentElement.requestFullscreen) fullscreen.hidden = true;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.textContent = 'Use browser full screen';
  }
});
document.addEventListener('fullscreenchange', () => {
  fullscreen.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable], #slide-model-config pre')) return;
  const target = { ArrowRight: index + 1, PageDown: index + 1, ArrowLeft: index - 1, PageUp: index - 1, Home: 0, End: slideList.length - 1 }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  go(target);
});

const number = new Intl.NumberFormat('en-US');
const decimal = new Intl.NumberFormat('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const languages = [['eng', 'English'], ['khm', 'Khmer'], ['ind', 'Indonesian'], ['vie', 'Vietnamese']];
function addRow(tbody, values, highlight = false) {
  const row = el('tr', undefined, highlight ? 'highlight' : undefined);
  const heading = el('th', values[0]);
  heading.scope = 'row';
  row.append(heading, ...values.slice(1).map(value => el('td', value)));
  tbody.append(row);
}
function softmax(scores) {
  // Shifting every score by the same amount leaves softmax unchanged.
  const highestScore = Math.max(...scores);
  const weights = scores.map(score => Math.exp(score - highestScore));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / totalWeight);
}
function displayBars(container, entries, max, format) {
  container.replaceChildren(...entries.map(({label, value, focus}) => {
    const row = el('div', undefined, `bar-row${focus ? ' highlight' : ''}`);
    const track = el('div', undefined, 'bar-track');
    const fill = el('div', undefined, 'bar-fill');
    track.setAttribute('aria-hidden', 'true');
    fill.style.width = `${100 * value / max}%`;
    track.append(fill);
    row.append(el('span', label, 'bar-label'), track, el('strong', format(value)));
    return row;
  }));
}

// Attention demo: three tokens, with two coordinates in each vector.
const queries = [[1, 0], [1, 2], [0, 2]];
const keys = [[1, 0], [0, 1], [1, 1]];
const values = [[2, 0], [0, 3], [2, 4]];
const querySelect = find('#query-position');
const scale = find('#query-strength');
const formatVector = coordinates => `(${coordinates.map(value => Number(value.toFixed(2))).join(', ')})`;
function drawAttention() {
  const position = Number(querySelect.value);
  const strength = Number(scale.value);
  const query = queries[position].map(value => value * strength);
  const scoreDivisor = Math.sqrt(query.length);

  const scores = keys.map((key, tokenIndex) => {
    // The mask gives future tokens zero weight after softmax.
    if (tokenIndex > position) return -Infinity;
    const dotProduct = key.reduce((sum, value, coordinate) => sum + value * query[coordinate], 0);
    return dotProduct / scoreDivisor;
  });
  const weights = softmax(scores);
  const output = query.map((_, coordinate) =>
    values.reduce((sum, value, tokenIndex) => sum + weights[tokenIndex] * value[coordinate], 0));

  find('#query-value').textContent = strength.toFixed(1);
  find('#attention-query').textContent = `Query q = ${formatVector(query)}. Each allowed score is q · key ÷ √${query.length}.`;
  const rows = find('#attention-rows');
  rows.replaceChildren();
  keys.forEach((key, tokenIndex) => {
    const score = scores[tokenIndex];
    addRow(rows, [
      `Token ${tokenIndex + 1}`, formatVector(key), formatVector(values[tokenIndex]),
      Number.isFinite(score) ? score.toFixed(3) : '−∞', weights[tokenIndex].toFixed(3),
    ], tokenIndex === position);
  });
  find('#attention-output').textContent = `Weighted output ${formatVector(output)}`;
}
querySelect.addEventListener('change', drawAttention);
scale.addEventListener('input', drawAttention);
drawAttention();

// Loss demo: learn three scores for one target token.
const candidateWords = ['rights', 'being', 'law'];
const lossForm = find('#loss-form');
const lossAdvanced = find('#loss-advanced');
const lossChart = find('#loss-chart');
const lossSettings = lossForm.querySelectorAll('input, select');
const lossStart = find('#loss-start');
const lossReset = find('#loss-reset');
const lossValue = find('#loss-value');
const lossProbabilities = find('#loss-probabilities');
let training;
let trainingTimer;

function crossEntropy(logits, targetIndex) {
  // Compute -ln(p_target) directly from the shifted scores.
  const highestLogit = Math.max(...logits);
  const totalWeight = logits.reduce((sum, logit) => sum + Math.exp(logit - highestLogit), 0);
  return Math.log(totalWeight) + (highestLogit - logits[targetIndex]);
}
function readLossSettings() {
  return {
    epochs: find('#loss-epochs').valueAsNumber,
    rate: find('#learning-rate').valueAsNumber,
    target: Number(find('#loss-target').value),
    start: candidateWords.map(word => find(`#logit-${word}`).valueAsNumber),
  };
}
function paintLossChart() {
  const {width, height} = lossChart.getBoundingClientRect();
  if (!width || !height) return;
  const ctx = lossChart.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  lossChart.width = Math.round(width * dpr);
  lossChart.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  const left = 46, top = 27, right = width - 17, bottom = height - 41;
  const losses = training?.losses ?? [];
  const last = losses.length - 1;
  const maxEpoch = training?.epochs ?? 1;
  const peak = Math.max(.01, losses[0] ?? 1);
  const ceiling = Math.ceil(peak * 10) / 10;
  const x = epoch => left + (right - left) * epoch / maxEpoch;
  const y = loss => bottom - (bottom - top) * loss / ceiling;

  ctx.fillStyle = '#535569';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Cross-entropy', 0, 12);
  ctx.strokeStyle = '#ddd9ea';
  ctx.textAlign = 'right';
  for (let tick = 0; tick <= 4; tick++) {
    const value = ceiling * tick / 4;
    const py = y(value);
    ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(right, py); ctx.stroke();
    ctx.fillText(value.toFixed(2), left - 7, py + 4);
  }
  ctx.textAlign = 'center';
  const ticks = training ? new Set([0, Math.floor(maxEpoch / 2), maxEpoch]) : [0];
  for (const tick of ticks) ctx.fillText(String(tick), x(tick), bottom + 15);
  ctx.fillText('Epoch', (left + right) / 2, height - 5);
  if (!training) return;

  ctx.strokeStyle = '#5541ad';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x(0), y(losses[0]));
  for (let i = 1; i <= last; i++) ctx.lineTo(x(i), y(losses[i]));
  ctx.stroke();
  ctx.fillStyle = '#5541ad';
  ctx.beginPath(); ctx.arc(x(last), y(losses[last]), 3.7, 0, Math.PI * 2); ctx.fill();
}
function drawLoss() {
  const active = Boolean(training);
  lossStart.disabled = active;
  lossReset.disabled = !active;
  lossSettings.forEach(field => { field.disabled = active; });
  lossProbabilities.hidden = !active;
  if (!active) {
    lossValue.textContent = 'Start training to plot the initial loss.';
    lossChart.setAttribute('aria-label', 'Cross-entropy loss versus epoch. No training run started.');
    paintLossChart();
    return;
  }

  const {logits, losses, target, epochs} = training;
  const last = losses.length - 1;
  const probs = softmax(logits);
  displayBars(find('#loss-bars'), candidateWords.map((label, i) => ({label, value: probs[i], focus: i === target})), 1,
    value => `${(value * 100).toFixed(1)}%`);
  const description = `Epoch ${last} of ${epochs} · Cross-entropy ${losses[last].toFixed(3)}`;
  lossValue.textContent = last ? `${description} (started at ${losses[0].toFixed(3)})` : description;
  lossChart.setAttribute('aria-label', `Cross-entropy loss versus epoch. ${description}. Starting loss ${losses[0].toFixed(3)}.`);
  paintLossChart();
}
function advanceEpoch() {
  const {logits, rate, target, losses, epochs} = training;
  const probabilities = softmax(logits);
  // Apply z_i ← z_i − learningRate × (p_i − y_i) to each score.
  training.logits = logits.map((logit, tokenIndex) => {
    const label = tokenIndex === target ? 1 : 0;
    const gradient = probabilities[tokenIndex] - label;
    return logit - rate * gradient;
  });
  losses.push(crossEntropy(training.logits, target));
  drawLoss();
  if (losses.length - 1 === epochs) clearInterval(trainingTimer);
}
lossForm.addEventListener('submit', event => {
  event.preventDefault();
  if (training) return;
  const {start, target, rate, epochs} = readLossSettings();
  training = {target, rate, epochs, logits: start, losses: [crossEntropy(start, target)]};
  drawLoss();
  // Keep short runs readable and cap the wait for longer runs.
  const interval = Math.max(32, Math.min(300, Math.ceil(8000 / epochs)));
  trainingTimer = setInterval(advanceEpoch, interval);
});
lossAdvanced.addEventListener('invalid', () => { lossAdvanced.open = true; }, true);
lossReset.addEventListener('click', () => {
  clearInterval(trainingTimer);
  training = undefined;
  lossProbabilities.open = false;
  drawLoss();
  lossStart.focus();
});
drawLoss();
new ResizeObserver(paintLossChart).observe(lossChart);

// Tokenizer demo: show saved examples immediately and encode other text in the worker.
study.scripts.forEach(([script, count]) => addRow(find('#script-counts'), [script, number.format(count)], script === 'Khmer'));
const tokenStatus = find('#token-status');
const tokenInput = find('#token-input');
const tokenList = find('#token-pieces');
const glyph = piece => /^\p{M}/u.test(piece) ? `◌${piece}` : piece.replaceAll('\n', '↵').replaceAll('\t', '⇥');
let worker;
let requestId = 0;
function showTokens(pairs, origin) {
  tokenStatus.textContent = `${pairs.length} ${pairs.length === 1 ? 'token' : 'tokens'} · ${origin}`;
  tokenList.replaceChildren(...pairs.map(([id, piece]) => {
    const item = el('li');
    const label = el('span', glyph(piece));
    label.title = Array.from(piece, c => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ');
    item.append(label, el('small', String(id)));
    return item;
  }));
}
function onTokenError(message) {
  tokenStatus.textContent = `${message} Verified examples are available below the text box.`;
}
function createWorker() {
  const instance = new Worker(new URL('./tokenizer-worker.js', import.meta.url), {type: 'module'});
  instance.onmessage = ({data}) => {
    if (data.id !== requestId) return;
    if (data.error) onTokenError(data.error);
    else showTokens(data.pieces, 'live encoding');
  };
  instance.onerror = () => {
    instance.terminate();
    worker = undefined;
    if (tokenStatus.textContent === 'Loading and encoding with the released tokenizer…') onTokenError('The tokenizer could not load.');
  };
  return instance;
}
function runTokenizer() {
  requestId++;
  const input = find('#nfc').checked ? tokenInput.value.normalize('NFC') : tokenInput.value;
  const preset = study.examples.find(item => item.text === input);
  if (preset) { showTokens(preset.pieces, 'verified example'); return; }
  if (!input) { showTokens([], 'empty input'); return; }
  tokenList.replaceChildren();
  tokenStatus.textContent = 'Loading and encoding with the released tokenizer…';
  try {
    worker ??= createWorker();
    worker.postMessage({id: requestId, input});
  } catch { onTokenError('The tokenizer could not start.'); }
}
find('#token-form').addEventListener('submit', event => { event.preventDefault(); runTokenizer(); });
study.examples.forEach(example => {
  const button = el('button', example.label);
  button.type = 'button';
  button.addEventListener('click', () => { tokenInput.value = example.text; runTokenizer(); });
  find('#presets').append(button);
});
runTokenizer();

// UDHR results: select one article or sum the same articles for each language.
const article = find('#article-choice');
const count = study.languages.eng.counts.length;
for (let i = 0; i < count; i++) article.add(new Option(`Article ${i + 1}`, String(i)));
function drawArticle() {
  const choice = article.value;
  const rows = languages.map(([code, label]) => {
    const result = study.languages[code];
    const tokenCount = choice === 'all' ? result.tokens : result.counts[Number(choice)];
    return {label, value: tokenCount, focus: code === 'khm'};
  });
  displayBars(find('#article-bars'), rows, Math.max(...rows.map(row => row.value)), value => number.format(value));
  const khmerCount = rows.find(row => row.label === 'Khmer').value;
  const englishCount = rows.find(row => row.label === 'English').value;
  const ratio = khmerCount / englishCount;
  find('#article-ratio').textContent = `Khmer used ${ratio.toFixed(2)}× as many tokens as English.`;
}
article.addEventListener('change', drawArticle);
drawArticle();
languages.forEach(([code, label]) => {
  const row = study.languages[code];
  addRow(find('#stat-rows'), [label, number.format(row.tokens), decimal.format(row.mean), decimal.format(row.median),
    decimal.format(row.sd), row.span.join('–')], code === 'khm');
});
const {min, median, max} = study.paired;
find('#paired-result').textContent = `Median ${median.toFixed(2)}×. The ${count} article ratios range from ${min.toFixed(2)}× to ${max.toFixed(2)}×.`;

const vocabSearch = find('#vocab-search');
function drawVocab() {
  const filter = vocabSearch.value.trim().toUpperCase();
  const entries = study.vocab.map(([id, piece]) => [id, piece, Array.from(piece, c =>
    `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ')])
    .filter(row => row.some(value => String(value).toUpperCase().includes(filter)));
  find('#vocab-count').textContent = `Showing ${entries.length} of ${study.vocab.length} entries`;
  find('#vocab-list').replaceChildren(...entries.map(([id, piece, points]) => {
    const item = el('div', undefined, 'vocab-entry');
    const text = el('span', glyph(piece), 'khmer-glyph');
    text.lang = 'km';
    item.append(el('strong', id), text, el('code', points));
    return item;
  }));
}
vocabSearch.addEventListener('input', drawVocab);
drawVocab();
fromHash();
