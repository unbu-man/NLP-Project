import { study } from './presentation-data.js';

const find = selector => document.querySelector(selector);
const slideList = Array.from(document.querySelectorAll('.slide'));
const jump = find('#slide-jump');
const repo = 'https://github.com/unbu-man/NLP-Project';
const model = 'https://huggingface.co/SeaLLMs/SeaLLM-7B-v2.5';
const source = {
  card: ['Model card', model],
  config: ['Model config', `${model}/blob/main/config.json`],
  code: ['Gemma implementation', 'https://github.com/huggingface/transformers/blob/main/src/transformers/models/gemma/modeling_gemma.py'],
  paper: ['Nguyen et al. (2024), arXiv:2312.00738v2', 'https://arxiv.org/pdf/2312.00738v2'],
  gemma: ['Gemma report', 'https://arxiv.org/html/2403.08295v4'],
  circuits: ['Transformer Circuits', 'https://transformer-circuits.pub/2021/framework/index.html'],
  weights: ['Checkpoint index', `${model}/blob/main/model.safetensors.index.json`],
  tokenizer: ['Pinned tokenizer', `${model}/blob/5d4c0d04ed7bb32857114a2a61878997d1b7858c/tokenizer.json`],
  udhr: ['UDHR XML editions', 'https://www.azcunadynamics.com/udhr'],
  run: ['Measured CSVs', `${repo}/tree/main/results`],
  loss: ['Causal loss implementation', 'https://github.com/huggingface/transformers/blob/main/src/transformers/loss/loss_utils.py'],
};
const speaker = {
  intro: 'Open with the word on the right. Ask how many pieces the tokenizer uses. Say that Alibaba adapted the pretrained Gemma model and that Khmer is one of the training languages.',
  architecture: 'Follow the five stages from left to right. At each sequence position the model has one vector. The tied output head compares the final vector with the embedding row of each candidate token.',
  block: 'Point at the two skip connections in the equations. Explain that RoPE changes query and key coordinates by position. The gated feed-forward layer transforms each position separately.',
  attention: 'Select the second token and point at the third row. The third row gets weight zero because it is in the future. Move the query scale down to zero to show how equal scores give equal allowed weights.',
  parameters: 'Explain one term in detail. The input embedding has 256,000 rows with 3,072 features each, and the output head reuses those same weights. The byte-count check confirms the full model count.',
  training: 'Use the paper for the training data and stages. Distinguish the objective, which defines what gets better, from the optimizer, which updates weights. The public sources leave the optimizer unspecified.',
  loss: 'Click Start training to watch the loss curve build one epoch at a time. Read the starting and final loss. Reset, change the learning rate, and compare the losses at the same epoch limit.',
  vocabulary: 'Explain that 88 is the number of stored entries containing Khmer characters. Many languages share Latin pieces, so Unicode script counts are the measurable quantity.',
  tokenizer: 'Start with the Khmer preset. Point out the coeng and vowel sign. Try a Khmer phrase, then the English phrase. The first custom input can take time while the tokenizer downloads.',
  udhr: 'Start with all 30 articles and read the four totals. Switch to Article 1 and explain how a matching article gives another comparison across translations.',
  statistics: 'A mean describes the typical count across all article bodies, and the median gives the middle of those counts. The paired ratio is calculated per matching article before taking the median.',
  conclusion: 'Answer the opening question using the word split and UDHR ratio. Explain that the experiment measures token counts. The sources list identifies where each kind of evidence comes from.',
  appendix: 'Show that the list contains all 88 entries. Filter for a token ID from the earlier demo to show its exact Unicode sequence.',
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

let index = 0;
function show(target) {
  const next = Math.max(0, Math.min(slideList.length - 1, target));
  const changed = next !== index;
  index = next;
  slideList.forEach((slide, i) => { slide.hidden = i !== index; });
  const active = slideList[index];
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
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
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
  const best = Math.max(...scores);
  const exponentials = scores.map(score => Math.exp(score - best));
  const total = exponentials.reduce((sum, value) => sum + value, 0);
  return exponentials.map(value => value / total);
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

const queries = [[1, 0], [1, 2], [0, 2]];
const keys = [[1, 0], [0, 1], [1, 1]];
const values = [[2, 0], [0, 3], [2, 4]];
const querySelect = find('#query-position');
const scale = find('#query-strength');
const vector = xs => `(${xs.map(x => Number(x.toFixed(2))).join(', ')})`;
function drawAttention() {
  const position = Number(querySelect.value);
  const strength = Number(scale.value);
  const query = queries[position].map(x => x * strength);
  const scores = keys.map((key, i) => i > position ? -Infinity :
    key.reduce((sum, x, d) => sum + x * query[d], 0) / Math.sqrt(query.length));
  const weights = softmax(scores);
  const out = query.map((_, d) => values.reduce((sum, item, i) => sum + item[d] * weights[i], 0));
  find('#query-value').textContent = strength.toFixed(1);
  find('#attention-query').textContent = `Query q = ${vector(query)}. Scores are divided by √2.`;
  const rows = find('#attention-rows');
  rows.replaceChildren();
  keys.forEach((key, i) => addRow(rows, [`Token ${i + 1}`, vector(key), vector(values[i]),
    Number.isFinite(scores[i]) ? scores[i].toFixed(3) : '−∞', weights[i].toFixed(3)], i === position));
  find('#attention-output').textContent = `Weighted output ${vector(out)}`;
}
querySelect.addEventListener('change', drawAttention);
scale.addEventListener('input', drawAttention);
drawAttention();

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

function lossOf(logits, target) {
  const largest = Math.max(...logits);
  return Math.log(logits.reduce((sum, z) => sum + Math.exp(z - largest), 0)) + (largest - logits[target]);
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
  training.logits = logits.map((z, i) => z - rate * (probabilities[i] - Number(i === target)));
  losses.push(lossOf(training.logits, target));
  drawLoss();
  if (losses.length - 1 === epochs) clearInterval(trainingTimer);
}
lossForm.addEventListener('submit', event => {
  event.preventDefault();
  if (training) return;
  const {start, target, rate, epochs} = readLossSettings();
  training = {target, rate, epochs, logits: start, losses: [lossOf(start, target)]};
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

const article = find('#article-choice');
const count = study.languages.eng.counts.length;
for (let i = 0; i < count; i++) article.add(new Option(`Article ${i + 1}`, String(i)));
function drawArticle() {
  const choice = article.value;
  const rows = languages.map(([code, label]) => ({label, focus: code === 'khm', value: choice === 'all' ?
    study.languages[code].tokens : study.languages[code].counts[Number(choice)]}));
  displayBars(find('#article-bars'), rows, Math.max(...rows.map(row => row.value)), value => number.format(value));
  find('#article-ratio').textContent = `Khmer used ${(rows[1].value / rows[0].value).toFixed(2)}× as many tokens as English.`;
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
