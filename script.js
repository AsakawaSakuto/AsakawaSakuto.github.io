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

function enableSlideNavigation(viewer, move) {
  viewer.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
  let start;
  viewer.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  });
  viewer.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
  });
}
for (const viewer of [dialog, document.querySelector(".gallery")]) {
  enableSlideNavigation(viewer, step => {
    selectSlide(currentSlide + step);
    if (thumbs.includes(document.activeElement)) thumbs[currentSlide].focus();
  });
}
selectSlide(0);

const portraits = document.querySelector(".portraits");
const photos = portraits.querySelectorAll("figure");
let photoIndex = 0;

function movePortrait(step) {
  photos[photoIndex].hidden = true;
  photoIndex = (photoIndex + step + photos.length) % photos.length;
  photos[photoIndex].hidden = false;
}

portraits.querySelector(".portrait-prev").addEventListener("click", () => movePortrait(-1));
portraits.querySelector(".portrait-next").addEventListener("click", () => movePortrait(1));
enableSlideNavigation(portraits, movePortrait);
