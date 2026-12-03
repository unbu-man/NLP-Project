const slides = Array.from(document.querySelectorAll(".slide"));
const stage = document.querySelector(".stage");
const controls = document.querySelector(".slide-controls");
const picker = document.querySelector("#slide-picker");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const fullscreen = document.querySelector("#fullscreen");
const status = document.querySelector("#slide-status");
const flowControls = document.querySelector("#architecture-demo");
const flowToggle = document.querySelector("#flow-toggle");
const flowDescription = document.querySelector("#flow-description");
const flowCounter = document.querySelector("#flow-counter");
const configButton = document.querySelector("#view-config");
const configDialog = document.querySelector("#model-config");
const diagram = document.querySelector("#slide-2");
const diagramParts = Array.from(diagram.querySelectorAll("[data-flow]"));
const vocabulary = document.querySelector("#slide-3");
const lookupParts = Array.from(vocabulary.querySelectorAll("[data-lookup]"));
const lookupControls = document.querySelector("#vocabulary-demo");
const lookupBack = document.querySelector("#lookup-back");
const lookupNext = document.querySelector("#lookup-next");
const lookupDescription = document.querySelector("#lookup-description");
const lookupCounter = document.querySelector("#lookup-counter");
const lookupFormula = document.querySelector("#lookup-formula");
const lookupSteps = [
  { parts: [], message: lookupDescription.textContent },
  { parts: ["token-1"], message: "Start with t₁, the token ID at the first position." },
  { parts: ["token-1", "to-table", "table"], formula: "lookup-table-1", message: "Use t₁ to select one row of the embedding table E." },
  { parts: ["to-output", "output", "row-1"], formula: "lookup-output-1", message: "Place that vector in the first row of X because the token came first." },
  { parts: ["token-2"], message: "Now take t₂, the token ID at the second position." },
  { parts: ["token-2", "to-table", "table"], formula: "lookup-table-2", message: "Use t₂ to select its row of E. The token ID determines which row to read." },
  { parts: ["to-output", "output", "row-2"], formula: "lookup-output-2", message: "Place that vector in the second row of X because the token came second." },
  { parts: ["token-last"], general: true, message: "Skip the middle positions in the diagram and take tₙ, the last token ID. Every middle token uses the same lookup." },
  { parts: ["token-last", "to-table", "table"], general: true, formula: "lookup-table-n", message: "Use the value of tₙ to select its row in the embedding table E." },
  { parts: ["to-output", "output", "row-last"], general: true, formula: "lookup-output-n", message: "Place the vector in row n of X because tₙ is at position n." },
  { parts: ["output", "row-1", "row-2", "row-last", "dimensions"], general: true, formula: "lookup-matrix", message: "One vector per token gives n rows and 3,072 columns in X." },
];
const blockCount = 28;
const flowIntro = flowDescription.textContent;
const flowFrames = [
  { parts: ["tokens"], message: "Start with the input token IDs.", duration: 1000 },
  { parts: ["to-embedding", "embedding"], message: "Look up an embedding vector for each token ID.", duration: 1250 },
  { block: 1, parts: ["to-decoder", "norm-attention"], message: "RMSNorm scales the hidden states before attention.", duration: 1250 },
  { block: 1, parts: ["to-attention", "attention"], message: "Multi-head attention uses RoPE on Q and K and combines information from visible tokens.", duration: 1500 },
  { block: 1, parts: ["attention-branch", "attention-residual", "attention-add"], message: "Add the attention output to the block input.", duration: 1300 },
  { block: 1, parts: ["to-ffn-norm", "norm-ffn", "to-ffn", "ffn"], message: "Normalize again, then transform the features with the GeGLU feed-forward network.", duration: 1500 },
  { block: 1, parts: ["ffn-residual", "ffn-branch", "ffn-add"], message: "Add the feed-forward output to its residual stream. Block 1 is complete.", duration: 1500 },
  ...Array.from({ length: blockCount - 1 }, (_, index) => ({
    block: index + 2,
    parts: ["decoder"],
    message: "Each remaining block repeats these operations with its own weights.",
    duration: 260,
  })),
  { parts: ["to-final-norm", "final-norm"], message: "After block 28, apply the final RMSNorm.", duration: 1500 },
  { parts: ["to-output", "output"], message: "The tied output head produces logits for the next token.", duration: 1500 },
];
let current = 0;
let flowStep = -1;
let lookupStep = 0;
let timer;
let deadline;
let remaining;
let paused = false;

function showSlide(index) {
  if (index !== current) {
    if (configDialog.open) configDialog.close();
    resetFlow();
    showLookupStep(0);
  }
  current = index;
  slides.forEach((slide, position) => {
    slide.hidden = position !== index;
  });
  picker.value = slides[index].id;
  status.textContent = `Slide ${index + 1} of ${slides.length}`;
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  flowControls.hidden = slides[index] !== diagram;
  lookupControls.hidden = slides[index] !== vocabulary;
}

function showLookupStep(index) {
  lookupStep = index;
  const step = lookupSteps[index];
  const last = lookupSteps.length - 1;
  vocabulary.classList.toggle("lookup-general", Boolean(step.general));
  lookupParts.forEach((part) => {
    part.classList.toggle("lookup-active", step.parts.includes(part.dataset.lookup));
  });
  lookupDescription.textContent = step.message;
  lookupFormula.replaceChildren();
  if (step.formula) {
    lookupFormula.append(document.getElementById(step.formula).content.cloneNode(true));
  }
  lookupFormula.hidden = !step.formula;
  lookupCounter.textContent = `Step ${index} / ${last}`;
  lookupCounter.hidden = index === 0;
  lookupBack.disabled = index === 0;
  lookupNext.textContent = index === last ? "Replay lookup" : index === 0 ? "Start lookup" : "Next step";
}

function resetFlow() {
  clearTimeout(timer);
  timer = undefined;
  flowStep = -1;
  paused = false;
  diagram.classList.remove("flow-paused");
  diagramParts.forEach((part) => part.classList.remove("flow-active"));
  flowCounter.hidden = true;
  flowToggle.textContent = "Start animation";
  flowDescription.textContent = flowIntro;
}

function scheduleFlow() {
  deadline = performance.now() + remaining;
  timer = setTimeout(advanceFlow, remaining);
}

function advanceFlow() {
  flowStep += 1;
  const frame = flowFrames[flowStep];
  if (!frame) {
    timer = undefined;
    flowToggle.textContent = "Replay animation";
    return;
  }

  diagram.style.setProperty("--flow-duration", `${frame.duration}ms`);
  diagramParts.forEach((part) => {
    part.classList.toggle("flow-active", frame.parts.includes(part.dataset.flow));
  });
  if (flowDescription.textContent !== frame.message) {
    flowDescription.textContent = frame.message;
  }
  flowCounter.hidden = !frame.block;
  if (frame.block) flowCounter.textContent = `Block ${frame.block} / ${blockCount}`;
  remaining = frame.duration;
  scheduleFlow();
}

function jumpTo(index) {
  if (index === current || index < 0 || index >= slides.length) return;
  history.pushState(null, "", `#${slides[index].id}`);
  showSlide(index);
}

function readSlideLink() {
  const index = slides.findIndex((slide) => `#${slide.id}` === location.hash);
  showSlide(Math.max(0, index));
}

previous.addEventListener("click", () => jumpTo(current - 1));
next.addEventListener("click", () => jumpTo(current + 1));
picker.addEventListener("change", () => jumpTo(picker.selectedIndex));
window.addEventListener("hashchange", readSlideLink);
configButton.addEventListener("click", () => configDialog.showModal());
lookupBack.addEventListener("click", () => showLookupStep(lookupStep - 1));
lookupNext.addEventListener("click", () => {
  const nextStep = lookupStep === lookupSteps.length - 1 ? 1 : lookupStep + 1;
  showLookupStep(nextStep);
});

flowToggle.addEventListener("click", () => {
  if (timer !== undefined && !paused) {
    remaining = Math.max(0, deadline - performance.now());
    clearTimeout(timer);
    paused = true;
    diagram.classList.add("flow-paused");
    flowToggle.textContent = "Resume";
    return;
  }
  if (paused) {
    paused = false;
    diagram.classList.remove("flow-paused");
    scheduleFlow();
  } else {
    resetFlow();
    advanceFlow();
  }
  flowToggle.textContent = "Pause";
});

document.addEventListener("keydown", (event) => {
  if (configDialog.open || event.altKey || event.ctrlKey || event.metaKey || event.target === picker) return;
  const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!offset) return;
  event.preventDefault();
  jumpTo(current + offset);
});

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", () => stage.requestFullscreen());
readSlideLink();
controls.hidden = false;
