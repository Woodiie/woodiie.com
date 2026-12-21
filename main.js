// Builds the bubbles, the gallery and the lightbox from builds.js.
// You shouldn't need to edit this file.

// Imgur serves smaller copies if you add a letter to the image id:
// l = 640px, h = 1024px. For files in images/builds/ the -thumb.jpg copy is used.
function sized(url, size) {
  const m = url.match(/^https:\/\/i\.imgur\.com\/([A-Za-z0-9]+)\.(jpe?g|png|gif|webp)$/);
  if (m) return `https://i.imgur.com/${m[1]}${size}.jpg`;
  // your own files: use the small "-thumb.jpg" copy that sits next to the full image
  if (/^images\/(builds|riftwood|majestypvp)\/.+\.jpg$/.test(url) && !url.endsWith("-thumb.jpg")) return url.replace(/\.jpg$/, "-thumb.jpg");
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
  if (b.glow) el.style.setProperty("--glow", b.glow);
  el.innerHTML = `
    <span class="bubble-img" style="background-image:url('${sized(b.images[0], "l")}')"></span>
    <span class="bubble-label">${esc(b.title)}</span>`;
  el.setAttribute("aria-label", `Open ${b.title}`);
  el.addEventListener("click", () => { if (b.page) location.href = b.page; else openLightbox(index, 0); });
  document.getElementById(side === "left" ? "bubblesLeft" : "bubblesRight").appendChild(el);
});

// Hovering a bubble: it grows (CSS) and its neighbours on the same side
// are nudged away from it.
document.querySelectorAll(".bubbles").forEach(col => {
  const PUSH = 18; // px
  function push(hovered) {
    const h = hovered.getBoundingClientRect(), hx = h.left + h.width / 2, hy = h.top + h.height / 2;
    for (const b of col.querySelectorAll(".bubble")) {
      if (b === hovered) { b.style.setProperty("--push-x", "0px"); b.style.setProperty("--push-y", "0px"); continue; }
      const r = b.getBoundingClientRect();
      let dx = r.left + r.width / 2 - hx, dy = r.top + r.height / 2 - hy;
      const d = Math.hypot(dx, dy) || 1;
      b.style.setProperty("--push-x", `${(dx / d) * PUSH}px`);
      b.style.setProperty("--push-y", `${(dy / d) * PUSH}px`);
    }
  }
  function reset() { col.querySelectorAll(".bubble").forEach(b => { b.style.removeProperty("--push-x"); b.style.removeProperty("--push-y"); }); }
  col.querySelectorAll(".bubble").forEach(b => {
    b.addEventListener("pointerenter", () => push(b));
    b.addEventListener("focus", () => push(b));
    b.addEventListener("pointerleave", reset);
    b.addEventListener("blur", reset);
  });
});

// ---------- Gallery ----------
const grid = document.getElementById("grid");
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("buildCount").textContent = `${BUILDS.length} builds`;

BUILDS.forEach((b, i) => {
  if (b.wide) { grid.appendChild(wideCard(b)); return; }
  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  if (b.glow) card.style.setProperty("--glow", b.glow);
  const count = b.video ? `<span class="wide-cta card-pill">▶ Video</span>`
    : b.images.length > 1 ? `<span class="wide-cta card-pill">${b.images.length} photos</span>` : "";
  const play = b.video ? `<span class="card-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>` : "";
  const tags = (b.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("");
  card.innerHTML = `
    <div class="card-inner">
      <div class="card-img">
        <img src="${sized(b.images[0], "h")}" alt="${esc(b.title)}" loading="lazy">
        ${play}
      </div>
      <div class="card-body card-body-row">
        <div>
          ${b.date ? `<span class="card-date">${esc(b.date)}</span>` : ""}
          <h3>${esc(b.title)}</h3>
          ${b.note ? `<p class="card-note">${esc(b.note)}</p>` : ""}
          ${tags ? `<div class="tags">${tags}</div>` : ""}
          ${b.link ? `<a class="card-link" href="${esc(b.link)}" target="_blank" rel="noopener">More screenshots ↗</a>` : ""}
        </div>
        ${count}
      </div>
    </div>`;
  card.addEventListener("click", e => { if (!e.target.closest("a")) openLightbox(i, 0); });
  card.addEventListener("keydown", e => { if (e.key === "Enter") openLightbox(i, 0); });
  grid.appendChild(card);
});

// Wide card: spans the whole row, shows three photos, opens its own page.
function wideCard(b) {
  const card = document.createElement(b.page ? "a" : "article");
  card.className = "card card-wide";
  if (b.page) card.href = b.page;
  if (b.glow) card.style.setProperty("--glow", b.glow);
  const tags = (b.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("");
  const panels = b.images.slice(0, 3).map((src, n) =>
    `<div class="wide-panel" data-glow="${esc((b.glows || [])[n] || b.glow || "")}"><img src="${sized(src, "h")}" alt="${esc(b.title)}" loading="lazy"></div>`).join("");
  const count = b.count || b.images.length;
  card.innerHTML = `
    <div class="card-inner">
      <div class="wide-strip">${panels}</div>
      <div class="card-body wide-body">
        <div>
          ${b.date ? `<span class="card-date">${esc(b.date)}</span>` : ""}
          <h3>${esc(b.title)}</h3>
          ${b.note ? `<p class="card-note">${esc(b.note)}</p>` : ""}
          ${tags ? `<div class="tags">${tags}</div>` : ""}
        </div>
        ${b.page ? `<span class="wide-cta">See all ${count} photos <span aria-hidden="true">→</span></span>`
                 : count > 1 ? `<span class="wide-cta card-pill">${count} photos</span>` : ""}
      </div>
    </div>`;
  // the glow takes the colour of the photo under the mouse
  card.querySelectorAll(".wide-panel").forEach(p => p.addEventListener("pointerenter", () => {
    if (p.dataset.glow) card.style.setProperty("--glow", p.dataset.glow);
  }));
  card.addEventListener("pointerleave", () => b.glow && card.style.setProperty("--glow", b.glow));
  if (!b.page) {
    // no page of its own: open the big image view, starting at the photo that was clicked
    card.tabIndex = 0;
    card.addEventListener("click", e => {
      const panel = e.target.closest(".wide-panel");
      const start = panel ? [...card.querySelectorAll(".wide-panel")].indexOf(panel) : 0;
      openLightbox(BUILDS.indexOf(b), Math.max(0, start));
    });
    card.addEventListener("keydown", e => { if (e.key === "Enter") openLightbox(BUILDS.indexOf(b), 0); });
  }
  return card;
}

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
  if (card.style.getPropertyValue("--glow") || !card.querySelector(".card-img img")) continue;   // colour already set in builds.js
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
  lightbox.classList.toggle("listmode", multi && phone.matches);
  if (multi && phone.matches) { showList(b); return; }
  document.getElementById("lbPrev").style.visibility = multi ? "" : "hidden";
  document.getElementById("lbNext").style.visibility = multi ? "" : "hidden";
  setZoom(false);
  // the row of all photos under the big one, current one highlighted
  const thumbs = document.getElementById("lbThumbs");
  if (thumbs.dataset.build !== String(curBuild)) {
    thumbs.dataset.build = curBuild;
    thumbs.innerHTML = multi ? b.images.map((src, n) =>
      `<button class="lb-thumb" type="button" data-n="${n}" aria-label="Photo ${n + 1}"><img src="${esc(sized(src, "m"))}" alt="" loading="lazy"></button>`).join("") : "";
  }
  thumbs.querySelectorAll(".lb-thumb").forEach(t => t.classList.toggle("active", +t.dataset.n === curImg));
  const act = thumbs.querySelector(".lb-thumb.active");
  if (act) thumbs.scrollTo({ left: act.offsetLeft - thumbs.clientWidth / 2 + act.offsetWidth / 2, behavior: "smooth" });
}

// Phones: every photo in a column (about 3 on screen); scroll up and down, tap one to zoom in
const phone = matchMedia("(max-width: 760px)");
const lbList = document.getElementById("lbList");
let listObserver = null;
function showList(b) {
  lbImg.removeAttribute("src");
  if (lbList.dataset.build !== String(curBuild)) {
    lbList.dataset.build = curBuild;
    lbList.innerHTML = b.images.map((src, n) =>
      `<div class="lb-item" data-n="${n}"><img src="${esc(sized(src, "l"))}" data-full="${esc(src)}" alt="${esc(b.title)} ${n + 1}" loading="lazy"></div>`).join("");
    if (listObserver) listObserver.disconnect();
    // the photo at the top of the list is the "current" one: update the counter
    listObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        curImg = +en.target.dataset.n;
        document.getElementById("lbCount").textContent = `${curImg + 1} / ${b.images.length}`;
        lbList.querySelectorAll(".lb-item").forEach(it => it.classList.toggle("active", it === en.target));
      });
    }, { root: lbList, rootMargin: "-8% 0px -88% 0px" });
    lbList.querySelectorAll(".lb-item").forEach(it => listObserver.observe(it));
  }
  const start = lbList.children[curImg];
  requestAnimationFrame(() => { lbList.scrollTop = start ? start.offsetTop - lbList.children[0].offsetTop : 0; });
}
lbList.addEventListener("click", e => {
  const it = e.target.closest(".lb-item");
  if (!it) return;
  e.stopPropagation();
  const img = it.querySelector("img");
  const big = !it.classList.contains("big");
  lbList.querySelectorAll(".lb-item.big").forEach(o => o.classList.remove("big"));
  if (big) {
    if (img.src !== new URL(img.dataset.full, location.href).href) img.src = img.dataset.full; // sharper copy for zooming
    const r = it.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    it.classList.add("big");
    requestAnimationFrame(() => { it.scrollLeft = x * it.scrollWidth - r.width / 2; });
  }
});

// Desktop: click the photo to zoom in, then move the mouse to look around it
const canZoom = matchMedia("(hover: hover) and (pointer: fine)").matches;
function setZoom(on) {
  lightbox.classList.toggle("zoomable", canZoom && !BUILDS[curBuild].video);
  lightbox.classList.toggle("zoomed", !!on);
  if (!on) lbImg.style.transformOrigin = "50% 50%";
}
function aimZoom(e) {
  const r = document.getElementById("lbFrame").getBoundingClientRect(); // the frame doesn't grow when zoomed
  const x = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100));
  const y = Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100));
  lbImg.style.transformOrigin = `${x}% ${y}%`;
}
lbImg.addEventListener("click", e => {
  if (!canZoom) return;
  e.stopPropagation();
  const on = !lightbox.classList.contains("zoomed");
  if (on) aimZoom(e);
  setZoom(on);
});
lbImg.addEventListener("mousemove", e => { if (lightbox.classList.contains("zoomed")) aimZoom(e); });
lbImg.addEventListener("mouseleave", () => setZoom(false));
document.getElementById("lbThumbs").addEventListener("click", e => {
  const t = e.target.closest(".lb-thumb");
  if (!t) return;
  e.stopPropagation();
  curImg = +t.dataset.n; show();
});
function step(d) { const n = BUILDS[curBuild].images.length; curImg = (curImg + d + n) % n; show(); }
function openLightbox(b, i) { curBuild = b; curImg = i; lightbox.style.setProperty("--glow", BUILDS[b].glow || "255, 200, 140"); show(); lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false"); }
function closeLightbox() { lbVideo.pause(); lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); }

document.getElementById("lbClose").onclick = closeLightbox;
document.getElementById("lbPrev").onclick = e => { e.stopPropagation(); step(-1); };
document.getElementById("lbNext").onclick = e => { e.stopPropagation(); step(1); };
lightbox.addEventListener("click", e => { if (e.target === lightbox || e.target.matches(".lb-stage, .lb-row")) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});

// ---------- Clean addresses: no #… in the address bar ----------
// Links within the page scroll there without adding #builds etc. to the address.
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
  else target.scrollIntoView({ behavior: "smooth" });
});
// Coming back from another page (e.g. "All builds" on the Riftwood page): land on that section.
(function () {
  let to = null;
  try { to = sessionStorage.getItem("scrollTo"); sessionStorage.removeItem("scrollTo"); } catch {}
  if (!to && location.hash) to = location.hash.slice(1);
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  const el = to && document.getElementById(to);
  if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: "instant" }));
})();

// ---------- Phones and tablets (no mouse): glow follows the middle of the screen ----------
// An imaginary horizontal line runs across the middle of the screen. As you scroll,
// the card it crosses lights up in a band along the line (so both side edges glow),
// and the cards just above and below glow along the edge facing the middle.
if (window.matchMedia("(hover: none)").matches) {
  let ticking = false;
  function centreGlow() {
    ticking = false;
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    for (const card of grid.children) {
      const r = card.getBoundingClientRect();
      const near = r.bottom > cy - 320 && r.top < cy + 320;   // close enough to the middle to glow
      card.classList.toggle("glow-on", near);
      if (!near) continue;
      card.style.setProperty("--x", `${cx - r.left}px`);
      card.style.setProperty("--y", `${Math.max(0, Math.min(r.height, cy - r.top))}px`);
      // wide card: take the colour of the photo nearest the middle
      const panels = card.querySelectorAll(".wide-panel");
      if (panels.length) {
        let best = null, dist = Infinity;
        panels.forEach(p => { const pr = p.getBoundingClientRect(), d = Math.abs((pr.top + pr.bottom) / 2 - cy); if (d < dist) { dist = d; best = p; } });
        if (best && best.dataset.glow) card.style.setProperty("--glow", best.dataset.glow);
      }
    }
  }
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(centreGlow); } };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  queue();
}

// ---------- Age under the name, worked out from the birthday ----------
(() => {
  const el = document.getElementById("heroAge");
  if (!el) return;
  const birth = new Date(2001, 0, 20); // 20 January 2001
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--;
  el.textContent = `${age} YRS OLD`;
})();
