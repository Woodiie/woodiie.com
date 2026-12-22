// Builds a photo-tour page (Riftwood Mansion, MajestyPVP Spawn…) from its data file,
// e.g. riftwood-data.js. Which one is set by <body data-tour="riftwood">.
// You shouldn't need to edit this file.

const KEY = document.body.dataset.tour;
const PAGE = TOURS[KEY];
const PAGE_TITLE = `${PAGE.title} · Woodiie`;

const all = [];   // every photo in page order, for the big view
const main = document.getElementById("rwSections");
const index = document.getElementById("rwIndex");

PAGE.sections.forEach(section => {
  const id = section.slug || slug(section.title), total = section.images.length;
  if (!section.hideInIndex) index.insertAdjacentHTML("beforeend", `<a href="#${id}">${esc(section.title)}</a>`);
  const el = document.createElement("section");
  el.className = "rw-section";
  el.id = id;
  el.innerHTML = `<div class="section-head"><h2>${esc(section.title)}</h2><p class="muted">${total} ${total === 1 ? "photo" : "photos"}</p></div><div class="rw-grid"></div>`;
  const grid = el.querySelector(".rw-grid");
  section.images.forEach((img, i) => {
    const n = all.length, thumb = at(`images/${KEY}/${img.n}-thumb.webp`);
    all.push({
      src: at(`images/${KEY}/${img.n}.webp`), thumb, caption: img.caption,
      section: section.title, id, path: `${KEY}/${id}/${i + 1}`, pageTitle: `${section.title} ${i + 1}/${total} · ${PAGE_TITLE}`
    });
    const fig = document.createElement("figure");
    fig.className = "rw-photo";
    fig.tabIndex = 0;
    fig.innerHTML = `<div class="rw-img"><img src="${thumb}" alt="${esc(img.caption || section.title)}" loading="lazy"></div>${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}`;
    fig.addEventListener("click", () => Album.open(albumFor(n)));
    fig.addEventListener("keydown", e => { if (e.key === "Enter") Album.open(albumFor(n)); });
    grid.appendChild(fig);
  });
  main.appendChild(el);
});

const chapters = PAGE.sections.filter(s => !s.hideInIndex).length;
const count = (n, words) => `${n} ${n === 1 ? words.replace(/s$/, "") : words}`;
document.getElementById("rwStats").textContent = `${count(all.length, "photos")} · ${count(chapters, PAGE.unit)}`;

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
  const target = document.getElementById(a.getAttribute("href").slice(1));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
});
// "All builds" links: go back to the main page and land on the builds
document.querySelectorAll("[data-back]").forEach(a => a.addEventListener("click", () => {
  try { sessionStorage.setItem("scrollTo", a.dataset.back); } catch {}
}));

// ---------- Big photo view: only the photos of the section you opened ----------
function albumFor(n) {
  const p = all[n], items = all.filter(x => x.id === p.id);
  return { title: p.section, items, start: items.indexOf(p), glow: PAGE.glow, home: { path: KEY, title: PAGE_TITLE } };
}

// ---------- Shared links: /riftwood/grand-hall/3 opens that photo, /riftwood/grand-hall that section ----------
function photoFromAddress() {
  const [, id, num] = addressPath().split("/");
  const items = id && num ? all.filter(x => x.id === id) : [];
  return items.length ? albumFor(all.indexOf(items[Math.min(items.length, Math.max(1, +num || 1)) - 1])) : null;
}
(() => {
  const target = document.getElementById(addressPath().split("/")[1] || "");
  if (target) target.scrollIntoView({ behavior: "instant" });
  Album.followAddress(photoFromAddress);
})();
