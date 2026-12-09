const yearElement = document.querySelector("[data-current-year]");

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

// Swap missing profile images for the page's initials artwork.
document.querySelectorAll("[data-image-fallback]").forEach((image) => {
  const showFallback = () => {
    image.hidden = true;
    image.parentElement.classList.add("is-image-missing");
  };

  image.addEventListener("error", showFallback, { once: true });
  if (image.complete && image.naturalWidth === 0) {
    showFallback();
  }
});
