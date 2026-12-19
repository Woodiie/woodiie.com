// Builds the gallery from builds.js — you shouldn't need to edit this file.

const grid = document.getElementById("grid");
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCaption = document.getElementById("lbCaption");
let current = 0;

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("buildCount").textContent =
  BUILDS.length === 1 ? "1 build" : `${BUILDS.length} builds`;

// Hero background = the first build
if (BUILDS.length) {
  document.getElementById("heroBg").style.backgroundImage = `url("${BUILDS[0].full}")`;
}

BUILDS.forEach((b, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  card.innerHTML = `
    <div class="card-img"><img src="${b.thumb}" alt="${b.title}" loading="lazy"></div>
    <div class="card-body">
      ${b.date ? `<span class="card-date">${b.date}</span>` : ""}
      <h3>${b.title}</h3>
      ${b.description ? `<p>${b.description}</p>` : ""}
      ${b.tags && b.tags.length ? `<div class="tags">${b.tags.map(t => `<span class="tag">${t}</span>`).join("")}</div>` : ""}
    </div>`;
  card.addEventListener("click", () => openLightbox(i));
  card.addEventListener("keydown", e => { if (e.key === "Enter") openLightbox(i); });
  grid.appendChild(card);
});

function show(i) {
  current = (i + BUILDS.length) % BUILDS.length;
  const b = BUILDS[current];
  lbImg.src = b.full;
  lbImg.alt = b.title;
  lbCaption.textContent = b.title;
}
function openLightbox(i) { show(i); lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false"); }
function closeLightbox() { lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); }

document.getElementById("lbClose").onclick = closeLightbox;
document.getElementById("lbPrev").onclick = e => { e.stopPropagation(); show(current - 1); };
document.getElementById("lbNext").onclick = e => { e.stopPropagation(); show(current + 1); };
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});

// Hide prev/next arrows when there's only one build
if (BUILDS.length < 2) {
  document.getElementById("lbPrev").style.display = "none";
  document.getElementById("lbNext").style.display = "none";
}
