// Builds the bubbles, the gallery and the lightbox from builds.js.
// You shouldn't need to edit this file.

// Imgur serves smaller copies if you add a letter to the image id:
// l = 640px, h = 1024px. For files in images/builds/ the -thumb.jpg copy is used.
function sized(url, size) {
  const m = url.match(/^https:\/\/i\.imgur\.com\/([A-Za-z0-9]+)\.(jpe?g|png|gif|webp)$/);
  if (m) return `https://i.imgur.com/${m[1]}${size}.jpg`;
  // your own files: use the small "-thumb.jpg" copy that sits next to the full image
  if (/^images\/builds\/.+\.jpg$/.test(url) && !url.endsWith("-thumb.jpg")) return url.replace(/\.jpg$/, "-thumb.jpg");
  return url;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Bubbles on the start page ----------
// Six spots, three on each side. Builds with a spot name go there;
// builds with bubble: true fill the spots that are still free.
const SPOTS = ["left-top", "left-middle", "left-bottom", "right-top", "right-middle", "right-bottom"];
const FILL_ORDER = ["left-top", "right-top", "left-bottom", "right-bottom", "left-middle", "right-middle"];
const spotOf = {};
BUILDS.forEach((b, i) => { if (SPOTS.includes(b.bubble) && !(b.bubble in spotOf)) spotOf[b.bubble] = i; });
BUILDS.forEach((b, i) => {
  if (b.bubble !== true) return;
  const free = FILL_ORDER.find(s => !(s in spotOf));
  if (free) spotOf[free] = i;
});
SPOTS.forEach((spot, n) => {
  if (!(spot in spotOf)) return;
  const index = spotOf[spot], b = BUILDS[index];
  const [side, pos] = spot.split("-");
  const el = document.createElement("button");
  el.className = `bubble bubble-${pos}`;
  el.style.setProperty("--delay", `${(n * 0.9) % 5}s`);
  el.style.setProperty("--dur", `${6 + (n % 3)}s`);
  el.innerHTML = `
    <span class="bubble-img" style="background-image:url('${sized(b.images[0], "l")}')"></span>
    <span class="bubble-label">${esc(b.title)}</span>`;
  el.setAttribute("aria-label", `Open ${b.title}`);
  el.addEventListener("click", () => openLightbox(index, 0));
  document.getElementById(side === "left" ? "bubblesLeft" : "bubblesRight").appendChild(el);
});

// ---------- Gallery ----------
const grid = document.getElementById("grid");
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("buildCount").textContent = `${BUILDS.length} builds`;

BUILDS.forEach((b, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  if (b.glow) card.style.setProperty("--glow", b.glow);
  const count = b.video ? `<span class="card-count">▶ Video</span>`
    : b.images.length > 1 ? `<span class="card-count">${b.images.length} photos</span>` : "";
  const play = b.video ? `<span class="card-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>` : "";
  const tags = (b.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("");
  card.innerHTML = `
    <div class="card-inner">
      <div class="card-img">
        <img src="${sized(b.images[0], "h")}" alt="${esc(b.title)}" loading="lazy">
        ${count}${play}
      </div>
      <div class="card-body">
        ${b.date ? `<span class="card-date">${esc(b.date)}</span>` : ""}
        <h3>${esc(b.title)}</h3>
        ${b.note ? `<p class="card-note">${esc(b.note)}</p>` : ""}
        ${tags ? `<div class="tags">${tags}</div>` : ""}
        ${b.link ? `<a class="card-link" href="${esc(b.link)}" target="_blank" rel="noopener">More screenshots ↗</a>` : ""}
      </div>
    </div>`;
  card.addEventListener("click", e => { if (!e.target.closest("a")) openLightbox(i, 0); });
  card.addEventListener("keydown", e => { if (e.key === "Enter") openLightbox(i, 0); });
  grid.appendChild(card);
});

// ---------- Spotlight glow on the cards ----------
// Only the card under the mouse glows; the glow follows the cursor inside it.
grid.addEventListener("pointermove", e => {
  const card = e.target.closest(".card");
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--x", `${e.clientX - r.left}px`);
  card.style.setProperty("--y", `${e.clientY - r.top}px`);
});

// Each card's glow colour is picked from its own screenshot:
// the most vivid colour in a tiny copy of the image, brightened a bit.
function glowFromImage(img) {
  const s = 32, c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, s, s);
  let data;
  try { data = ctx.getImageData(0, 0, s, s).data; } catch { return null; } // image not shareable
  const buckets = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = max / 255;
    if (max - min < 25 || l < 0.25) continue;            // skip greys and shadows
    const sat = (max - min) / max;
    let h = max === r ? (g - b) / (max - min) : max === g ? 2 + (b - r) / (max - min) : 4 + (r - g) / (max - min);
    h = ((h * 60) + 360) % 360;
    const w = sat * sat * l, k = buckets[Math.floor(h / 30) % 12];
    k.w += w; k.r += r * w; k.g += g * w; k.b += b * w;
  }
  const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
  if (best.w < 0.5) return null;
  let [r, g, b] = [best.r / best.w, best.g / best.w, best.b / best.w];
  const lift = 235 / Math.max(r, g, b);                    // brighten so it reads as light
  [r, g, b] = [r, g, b].map(v => Math.round(Math.min(255, v * lift * 0.9 + 255 * 0.1)));
  return `${r}, ${g}, ${b}`;
}
for (const card of grid.children) {
  if (card.style.getPropertyValue("--glow")) continue;   // colour already set in builds.js
  const src = card.querySelector(".card-img img").src;
  const probe = new Image();
  probe.crossOrigin = "anonymous";
  probe.onload = () => { const g = glowFromImage(probe); if (g) card.style.setProperty("--glow", g); };
  probe.src = src.replace(/h\.jpg$/, "s.jpg");          // tiny 90px copy from Imgur is plenty
}

// ---------- Discord: click to copy the username ----------
document.querySelectorAll("[data-discord]").forEach(btn => {
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(btn.dataset.discord); } catch {}
    btn.classList.add("copied");
    setTimeout(() => btn.classList.remove("copied"), 1600);
  });
});

// ---------- Background video behind the Builds section ----------
(function () {
  const holder = document.getElementById("videoBg");
  const v = typeof BACKGROUND_VIDEO !== "undefined" ? BACKGROUND_VIDEO : null;
  if (!holder || !v || (!v.file && !v.youtube)) { holder && holder.remove(); return; }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { holder.remove(); return; }

  function load() {
    if (v.file) {
      holder.innerHTML = `<video src="${esc(v.file)}" ${v.poster ? `poster="${esc(v.poster)}"` : ""} autoplay muted loop playsinline preload="auto" disablepictureinpicture></video>`;
    } else {
      const id = encodeURIComponent(v.youtube);
      const start = parseInt(v.start, 10) || 0;
      const params = `autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&disablekb=1&playsinline=1&rel=0&iv_load_policy=3&start=${start}`;
      holder.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?${params}" title="Riftwood Mansion showcase" allow="autoplay; encrypted-media" tabindex="-1"></iframe>`;
    }
    const media = holder.firstElementChild;
    media.addEventListener("load", () => setTimeout(() => holder.classList.add("ready"), 1200));
    if (v.file) media.addEventListener("playing", () => holder.classList.add("ready"));
  }
  // only start loading the video when the visitor scrolls towards it
  const io = new IntersectionObserver(entries => {
    if (entries.some(en => en.isIntersecting)) { io.disconnect(); load(); }
  }, { rootMargin: "300px" });
  io.observe(document.getElementById("builds"));
})();

// ---------- Lightbox ----------
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbVideo = document.getElementById("lbVideo");
let curBuild = 0, curImg = 0;

function show() {
  const b = BUILDS[curBuild];
  if (b.video) {
    lbImg.style.display = "none"; lbVideo.style.display = "";
    lbVideo.poster = b.images[0];
    if (lbVideo.getAttribute("src") !== encodeURI(b.video)) lbVideo.src = encodeURI(b.video);
    lbVideo.play().catch(() => {});
  } else {
    lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load(); lbVideo.style.display = "none";
    lbImg.style.display = "";
    lbImg.src = b.images[curImg];
    lbImg.alt = b.title;
  }
  const sub = (b.tags || []).find(t => t === "Interior" || t === "Exterior");
  document.getElementById("lbTitle").textContent = sub ? `${b.title} · ${sub}` : b.title;
  document.getElementById("lbCount").textContent = b.images.length > 1 ? `${curImg + 1} / ${b.images.length}` : "";
  const multi = !b.video && b.images.length > 1;
  document.getElementById("lbPrev").style.display = multi ? "" : "none";
  document.getElementById("lbNext").style.display = multi ? "" : "none";
}
function step(d) { const n = BUILDS[curBuild].images.length; curImg = (curImg + d + n) % n; show(); }
function openLightbox(b, i) { curBuild = b; curImg = i; show(); lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false"); }
function closeLightbox() { lbVideo.pause(); lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); }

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
