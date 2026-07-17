const current = document.body.dataset.prototype;

document.querySelectorAll("[data-prototype-link]").forEach((link) => {
  if (link.dataset.prototypeLink === current) {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  }
});

document.querySelectorAll("[data-progress]").forEach((item, index) => {
  if (index <= Number(current || 0) - 1) item.classList.add("is-active");
});
