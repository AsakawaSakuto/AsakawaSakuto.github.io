const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");

function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}

menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.querySelector("header").addEventListener("focusout", event => {
  if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
});

const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
function markSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? sections.find(section => "#" + section.id === location.hash && section.getBoundingClientRect().top >= 0) || sections.at(-1)
    : sections.findLast(section => section.getBoundingClientRect().top <= 160);
  links.forEach((link, index) => link.classList.toggle("active", sections[index] === current));
}
window.addEventListener("hashchange", markSection);
window.addEventListener("scroll", markSection, { passive: true });
markSection();

const sky = document.querySelector(".sky");
for (let n = 0; n < 26; n++) {
  const spark = document.createElement("i");
  spark.style.left = (48 + Math.random() * 51) + "%";
  spark.style.top = (45 + Math.random() * 46) + "%";
  spark.style.animationDelay = -Math.random() * 9 + "s";
  spark.style.animationDuration = 5 + Math.random() * 5 + "s";
  sky.append(spark);
}

const thumbs = [...document.querySelectorAll(".thumbs button")];
const screenButton = document.querySelector(".screen");
const dialog = document.querySelector("dialog");
let currentSlide = 0;

function selectSlide(index) {
  currentSlide = (index + thumbs.length) % thumbs.length;
  const image = thumbs[currentSlide].querySelector("img");
  thumbs.forEach((thumb, i) => thumb.setAttribute("aria-pressed", String(i === currentSlide)));
  for (const target of document.querySelectorAll(".screen img, .large")) {
    target.src = image.src;
    target.alt = image.alt;
  }
  for (const caption of document.querySelectorAll(".caption")) {
    const counter = document.createElement("b");
    counter.textContent = [currentSlide + 1, thumbs.length].map(n => String(n).padStart(2, "0")).join(" / ");
    caption.replaceChildren(counter, image.alt);
  }
}

thumbs.forEach((thumb, i) => thumb.addEventListener("click", () => selectSlide(i)));
screenButton.addEventListener("click", () => dialog.showModal());
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.querySelector(".next").addEventListener("click", () => selectSlide(currentSlide + 1));
dialog.querySelector(".prev").addEventListener("click", () => selectSlide(currentSlide - 1));

for (const viewer of [dialog, document.querySelector(".gallery")]) {
  viewer.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    selectSlide(currentSlide + (event.key === "ArrowLeft" ? -1 : 1));
    if (thumbs.includes(event.target)) thumbs[currentSlide].focus();
  });
  let start;
  viewer.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  });
  viewer.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) selectSlide(currentSlide + (dx < 0 ? 1 : -1));
  });
}
selectSlide(0);
