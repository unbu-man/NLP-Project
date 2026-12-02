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
const diagram = document.querySelector("#slide-2");
const diagramParts = Array.from(diagram.querySelectorAll("[data-flow]"));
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
let timer;
let deadline;
let remaining;
let paused = false;

function showSlide(index) {
  if (index !== current) resetFlow();
  current = index;
  slides.forEach((slide, position) => {
    slide.hidden = position !== index;
  });
  picker.value = slides[index].id;
  status.textContent = `Slide ${index + 1} of ${slides.length}`;
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  flowControls.hidden = slides[index] !== diagram;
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
  if (event.altKey || event.ctrlKey || event.metaKey || event.target === picker) return;
  const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!offset) return;
  event.preventDefault();
  jumpTo(current + offset);
});

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", () => stage.requestFullscreen());
readSlideLink();
controls.hidden = false;
