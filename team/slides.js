const slides = Array.from(document.querySelectorAll(".slide"));
const stage = document.querySelector(".stage");
const controls = document.querySelector(".slide-controls");
const picker = document.querySelector("#slide-picker");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const fullscreen = document.querySelector("#fullscreen");
const status = document.querySelector("#slide-status");
let current = 0;

function showSlide(index) {
  current = index;
  slides.forEach((slide, position) => {
    slide.hidden = position !== index;
  });
  picker.value = slides[index].id;
  status.textContent = `Slide ${index + 1} of ${slides.length}`;
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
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
