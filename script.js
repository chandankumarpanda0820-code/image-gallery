const galleryCards = [...document.querySelectorAll(".gallery-card")];
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const visibleCount = document.getElementById("visible-count");
const emptyState = document.getElementById("empty-state");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxCounter = document.getElementById("lightbox-counter");
const closeButton = document.getElementById("close-lightbox");
const previousButton = document.getElementById("prev-image");
const nextButton = document.getElementById("next-image");

const photos = galleryCards.map((card) => ({
  src: card.querySelector("img").src,
  alt: card.querySelector("img").alt,
  title: card.querySelector(".card-title").textContent,
  category: card.dataset.category
}));

let activeFilter = "all";
let currentIndex = 0;
let visiblePhotos = [...photos];
let lastFocusedElement = null;

function applyFilter(category) {
  activeFilter = category;
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  let count = 0;
  galleryCards.forEach((card) => {
    const show = category === "all" || card.dataset.category === category;
    card.hidden = !show;
    if (show) count++;
  });

  visiblePhotos = photos.filter((photo) => category === "all" || photo.category === category);
  visibleCount.textContent = String(count).padStart(2, "0");
  emptyState.hidden = count !== 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => applyFilter(button.dataset.filter));
});

function openLightbox(index) {
  currentIndex = index;
  lastFocusedElement = document.activeElement;
  renderLightbox();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeButton.focus();
}

function renderLightbox() {
  const photo = visiblePhotos[currentIndex];
  if (!photo) return;
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxTitle.textContent = photo.title;
  lightboxCounter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(visiblePhotos.length).padStart(2, "0")}`;
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastFocusedElement) lastFocusedElement.focus();
}

function showNext(step) {
  currentIndex = (currentIndex + step + visiblePhotos.length) % visiblePhotos.length;
  renderLightbox();
}

galleryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const photoIndex = Number(card.dataset.index);
    const selectedPhoto = photos[photoIndex];
    const filteredIndex = visiblePhotos.indexOf(selectedPhoto);
    if (filteredIndex !== -1) openLightbox(filteredIndex);
  });
});

closeButton.addEventListener("click", closeLightbox);
previousButton.addEventListener("click", () => showNext(-1));
nextButton.addEventListener("click", () => showNext(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showNext(-1);
  if (event.key === "ArrowRight") showNext(1);
});

applyFilter(activeFilter);
