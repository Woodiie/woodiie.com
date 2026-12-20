// Builds a photo-tour page (Riftwood Mansion, MajestyPVP Spawn) from its data file:
// riftwood-data.js (RIFTWOOD) or majestypvp-data.js (TOUR).
// You shouldn't need to edit this file.

const PAGE = typeof TOUR !== "undefined" ? TOUR : { dir: "riftwood", unit: "areas", sections: RIFTWOOD };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const all = [];   // every photo in page order, for the big view
const main = document.getElementById("rwSections");
const index = document.getElementById("rwIndex");

PAGE.sections.forEach(section => {
  const id = slug(section.title);
  if (!section.hideInIndex) index.insertAdjacentHTML("beforeend", `<a href="#${id}">${esc(section.title)}</a>`);
  const el = document.createElement("section");
  el.className = "rw-section";
  el.id = id;
  el.innerHTML = `<div class="section-head"><h2>${esc(section.title)}</h2><p class="muted">${section.images.length} ${section.images.length === 1 ? "photo" : "photos"}</p></div><div class="rw-grid"></div>`;
  const grid = el.querySelector(".rw-grid");
  section.images.forEach(img => {
    const n = all.length;
    all.push({ src: `../images/${PAGE.dir}/${img.n}.jpg`, section: section.title, caption: img.caption });
    const fig = document.createElement("figure");
    fig.className = "rw-photo";
    fig.tabIndex = 0;
    fig.innerHTML = `<div class="rw-img"><img src="../images/${PAGE.dir}/${img.n}-thumb.jpg" alt="${esc(img.caption || section.title)}" loading="lazy"></div>${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}`;
    fig.addEventListener("click", () => open(n));
    fig.addEventListener("keydown", e => { if (e.key === "Enter") open(n); });
    grid.appendChild(fig);
  });
  main.appendChild(el);
});

document.getElementById("rwStats").textContent = `${all.length} photos · ${PAGE.sections.filter(s => !s.hideInIndex).length} ${PAGE.unit}`;
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- "Back up" arrow: shows once the area links are scrolled out of view ----------
const topBtn = document.getElementById("rwTop");
new IntersectionObserver(([e]) => topBtn.classList.toggle("show", !e.isIntersecting)).observe(index);
topBtn.addEventListener("click", e => {
  e.preventDefault();
  index.scrollIntoView({ behavior: "smooth", block: "center" });
});

// ---------- Links within the page scroll there without adding #… to the address ----------
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.id === "rwTop") return;
  const target = document.querySelector(a.getAttribute("href"));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
});
// "All builds" links: go back to the main page and land on the builds
document.querySelectorAll("[data-back]").forEach(a => a.addEventListener("click", () => {
  try { sessionStorage.setItem("scrollTo", a.dataset.back); } catch {}
}));

// ---------- Big image view: arrows go through every photo on the page ----------
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
let cur = 0;
function show() {
  const p = all[cur];
  lbImg.src = p.src;
  lbImg.alt = p.caption || p.section;
  document.getElementById("lbTitle").textContent = p.section;
  document.getElementById("lbCount").textContent = `${cur + 1} / ${all.length}`;
  document.getElementById("lbCaption").textContent = p.caption || "";
  // load the neighbours early so flicking through feels instant
  [cur + 1, cur - 1].forEach(i => { if (all[i]) new Image().src = all[i].src; });
}
function open(n) { cur = n; show(); lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false"); }
function close() { lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); }
function step(d) { cur = (cur + d + all.length) % all.length; show(); }
document.getElementById("lbClose").onclick = close;
document.getElementById("lbPrev").onclick = e => { e.stopPropagation(); step(-1); };
document.getElementById("lbNext").onclick = e => { e.stopPropagation(); step(1); };
lightbox.addEventListener("click", e => { if (e.target === lightbox) close(); });
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") close();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});
