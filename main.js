// Builds the bubbles, the gallery and the lightbox from builds.js.
// You shouldn't need to edit this file.

// Imgur serves smaller copies if you add a letter to the image id:
// l = 640px, h = 1024px. Other image addresses are used as they are.
function sized(url, size) {
  const m = url.match(/^https:\/\/i\.imgur\.com\/([A-Za-z0-9]+)\.(jpe?g|png|gif|webp)$/);
  return m ? `https://i.imgur.com/${m[1]}${size}.jpg` : url;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Bubbles on the start page ----------
const bubbleBuilds = BUILDS.map((b, i) => ({ ...b, index: i })).filter(b => b.bubble).slice(0, 6);
bubbleBuilds.forEach((b, n) => {
  const side = n % 2 === 0 ? "bubblesLeft" : "bubblesRight";
  const el = document.createElement("button");
  el.className = "bubble";
  el.style.setProperty("--delay", `${(n * 0.9) % 5}s`);
  el.style.setProperty("--dur", `${6 + (n % 3)}s`);
  el.innerHTML = `
    <span class="bubble-img" style="background-image:url('${sized(b.images[0], "l")}')"></span>
    <span class="bubble-label">${esc(b.title)}</span>`;
  el.setAttribute("aria-label", `Open ${b.title}`);
  el.addEventListener("click", () => openLightbox(b.index, 0));
  document.getElementById(side).appendChild(el);
});

// ---------- Gallery ----------
const grid = document.getElementById("grid");
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("buildCount").textContent = `${BUILDS.length} builds`;

BUILDS.forEach((b, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  const count = b.images.length > 1 ? `<span class="card-count">${b.images.length} photos</span>` : "";
  card.innerHTML = `
    <div class="card-img">
      <img src="${sized(b.images[0], "h")}" alt="${esc(b.title)}" loading="lazy">
      ${count}
    </div>
    <div class="card-body">
      <h3>${esc(b.title)}</h3>
      ${b.note ? `<p class="card-note">${esc(b.note)}</p>` : ""}
      ${b.link ? `<a class="card-link" href="${esc(b.link)}" target="_blank" rel="noopener">More screenshots ↗</a>` : ""}
    </div>`;
  card.addEventListener("click", e => { if (!e.target.closest("a")) openLightbox(i, 0); });
  card.addEventListener("keydown", e => { if (e.key === "Enter") openLightbox(i, 0); });
  grid.appendChild(card);
});

// ---------- Lightbox ----------
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
let curBuild = 0, curImg = 0;

function show() {
  const b = BUILDS[curBuild];
  lbImg.src = b.images[curImg];
  lbImg.alt = b.title;
  document.getElementById("lbTitle").textContent = b.note ? `${b.title} · ${b.note}` : b.title;
  document.getElementById("lbCount").textContent = b.images.length > 1 ? `${curImg + 1} / ${b.images.length}` : "";
  const multi = b.images.length > 1;
  document.getElementById("lbPrev").style.display = multi ? "" : "none";
  document.getElementById("lbNext").style.display = multi ? "" : "none";
}
function step(d) { const n = BUILDS[curBuild].images.length; curImg = (curImg + d + n) % n; show(); }
function openLightbox(b, i) { curBuild = b; curImg = i; show(); lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false"); }
function closeLightbox() { lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); }

document.getElementById("lbClose").onclick = closeLightbox;
document.getElementById("lbPrev").onclick = e => { e.stopPropagation(); step(-1); };
document.getElementById("lbNext").onclick = e => { e.stopPropagation(); step(1); };
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});
