// The photo viewer ("album") used on every page: the main page and the
// Riftwood / MajestyPVP pages. It builds its own HTML, so pages only need
// <script src="album.js"></script> and then call:
//
//   Album.open({ title, items: [{ src, thumb, caption, path, pageTitle }], start, glow, video, poster, home })
//
// path is the photo's own address (e.g. "riftwood/grand-hall/3"): the address bar shows it
// while the photo is open, so the link can be copied and shared. home = { path, title } is
// the address and tab title to go back to when the viewer closes.
//
// Desktop: title + "1 / 6" above, big photo with arrows beside it, a row of all
//          photos below. Click the photo to zoom in, move the mouse to look around.
// Phones:  all photos in a column you scroll through (about 3 on screen);
//          tap a photo to zoom in and swipe sideways to look around.
// You shouldn't need to edit this file.

const Album = (() => {
  document.body.insertAdjacentHTML("beforeend", `
  <div class="lightbox lb-album" id="lightbox" aria-hidden="true">
    <button class="lb-close" id="lbClose" aria-label="Close">×</button>
    <div class="lb-stage">
      <div class="lb-head"><span id="lbTitle"></span><span class="lb-count" id="lbCount"></span></div>
      <div class="lb-row">
        <button class="lb-nav lb-prev" id="lbPrev" aria-label="Previous">‹</button>
        <div class="lb-frame" id="lbFrame">
          <img id="lbImg" alt="">
          <video id="lbVideo" controls playsinline preload="metadata"></video>
        </div>
        <button class="lb-nav lb-next" id="lbNext" aria-label="Next">›</button>
      </div>
      <div class="lb-caption" id="lbCaption"></div>
      <div class="lb-thumbs" id="lbThumbs"></div>
      <div class="lb-list" id="lbList"></div>
    </div>
  </div>`);

  const $ = id => document.getElementById(id);
  const box = $("lightbox"), img = $("lbImg"), video = $("lbVideo"), frame = $("lbFrame");
  const thumbs = $("lbThumbs"), list = $("lbList");
  const phone = matchMedia("(max-width: 760px)");
  const canZoom = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let A = null, cur = 0, observer = null, holdList = false;
  let pushed = false, lookup = () => null;   // pushed: opening the viewer added a step to the browser's history

  // Put the current photo's address in the address bar ("pushState" = new step, "replaceState" = same step)
  function setAddress(how, path, title) {
    if (title) document.title = title;
    if (path === undefined || location.protocol === "file:") return;
    try { history[how](null, "", ROOT + path); } catch {}   // browsers limit how often this may happen
  }
  const showAddress = (how = "replaceState") => setAddress(how, A.items[cur].path, A.items[cur].pageTitle);
  let addressTimer;
  const showAddressSoon = () => { clearTimeout(addressTimer); addressTimer = setTimeout(() => isOpen() && showAddress(), 250); };
  const isOpen = () => box.classList.contains("open");

  // fromAddress: the visitor arrived with the photo's link, so the address is already right
  function open(opts, fromAddress) {
    A = opts; cur = opts.start || 0;
    box.style.setProperty("--glow", opts.glow || getComputedStyle(box).getPropertyValue("--glow") || "255, 200, 140");
    thumbs.innerHTML = ""; list.innerHTML = ""; thumbs.dataset.ready = list.dataset.ready = "";
    show();
    box.classList.add("open"); box.setAttribute("aria-hidden", "false");
    pushed = !fromAddress && location.protocol !== "file:";
    showAddress(fromAddress ? "replaceState" : "pushState");
  }
  function hide() {
    clearTimeout(addressTimer);
    video.pause(); box.classList.remove("open"); box.setAttribute("aria-hidden", "true");
    if (A.home) document.title = A.home.title;
  }
  function close() {
    if (!isOpen()) return;
    hide();
    if (pushed) { pushed = false; history.back(); }
    else if (A.home) setAddress("replaceState", A.home.path);
  }
  // Open the photo in the address, now and when the browser's back/forward buttons are used
  function followAddress(fn) {
    lookup = fn;
    const now = lookup();
    if (now) open(now, true);
    addEventListener("popstate", () => {
      const photo = lookup();
      if (photo) open(photo, true); else if (isOpen()) { pushed = false; hide(); }
    });
  }

  function show() {
    const items = A.items, it = items[cur], multi = !A.video && items.length > 1;
    $("lbTitle").textContent = A.title;
    $("lbCount").textContent = items.length > 1 ? `${cur + 1} / ${items.length}` : "";
    box.classList.toggle("listmode", multi && phone.matches);
    if (multi && phone.matches) return showList();

    if (A.video) {
      img.style.display = "none"; video.style.display = "";
      video.poster = A.poster || "";
      if (video.getAttribute("src") !== A.video) video.src = A.video;
      video.play().catch(() => {});
    } else {
      video.pause(); video.removeAttribute("src"); video.load(); video.style.display = "none";
      img.style.display = ""; img.src = it.src; img.alt = it.caption || A.title;
      [cur + 1, cur - 1].forEach(i => { if (items[i]) new Image().src = items[i].src; }); // preload neighbours
    }
    $("lbCaption").textContent = (!A.video && it.caption) || "";
    $("lbPrev").style.visibility = $("lbNext").style.visibility = multi ? "" : "hidden";
    setZoom(false);

    if (multi && !thumbs.dataset.ready) {
      thumbs.dataset.ready = "1";
      thumbs.innerHTML = items.map((p, n) =>
        `<button class="lb-thumb" type="button" data-n="${n}" aria-label="Photo ${n + 1}"><img src="${esc(p.thumb || p.src)}" alt="" loading="lazy"></button>`).join("");
    }
    thumbs.querySelectorAll(".lb-thumb").forEach(t => t.classList.toggle("active", +t.dataset.n === cur));
    const act = thumbs.querySelector(".lb-thumb.active");
    if (act) thumbs.scrollTo({ left: act.offsetLeft - thumbs.clientWidth / 2 + act.offsetWidth / 2, behavior: "smooth" });
  }
  function step(d) { const n = A.items.length; cur = (cur + d + n) % n; show(); showAddressSoon(); }

  // ----- Phones: the scrolling column -----
  function showList() {
    img.removeAttribute("src"); video.pause();
    if (!list.dataset.ready) {
      list.dataset.ready = "1";
      list.innerHTML = A.items.map((p, n) =>
        `<div class="lb-item" data-n="${n}"><div class="lb-shot"><div class="lb-pan"><img src="${esc(p.thumb || p.src)}" data-full="${esc(p.src)}" alt="${esc(p.caption || A.title)}" loading="lazy"></div><span class="lb-zoomicon" aria-hidden="true"></span></div>${p.caption ? `<div class="lb-item-cap">${esc(p.caption)}</div>` : ""}</div>`).join("");
      if (observer) observer.disconnect();
      // the photo at the top of the list is the "current" one: update the counter
      observer = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting || holdList) return;
        cur = +en.target.dataset.n;
        markCurrent(); showAddressSoon();
      }), { root: list, rootMargin: "-8% 0px -88% 0px" });
      list.querySelectorAll(".lb-item").forEach(x => observer.observe(x));
    }
    holdList = true;   // keep the opened photo as the current one until the visitor scrolls
    markCurrent();
    const start = list.children[cur];
    requestAnimationFrame(() => { list.scrollTop = start ? start.offsetTop - list.children[0].offsetTop : 0; });
  }
  function markCurrent() {
    $("lbCount").textContent = `${cur + 1} / ${A.items.length}`;
    list.querySelectorAll(".lb-item").forEach((x, n) => x.classList.toggle("active", n === cur));
  }
  ["touchmove", "wheel"].forEach(ev => list.addEventListener(ev, () => { holdList = false; }, { passive: true }));
  list.addEventListener("click", e => {
    const it = e.target.closest(".lb-item");
    if (!it) return;
    e.stopPropagation();
    const pic = it.querySelector("img"), big = !it.classList.contains("big");
    list.querySelectorAll(".lb-item.big").forEach(o => o.classList.remove("big"));
    if (big) {
      if (pic.src !== new URL(pic.dataset.full, location.href).href) pic.src = pic.dataset.full; // sharper copy for zooming
      const r = it.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      it.classList.add("big");
      const pan = it.querySelector(".lb-pan");
      requestAnimationFrame(() => { pan.scrollLeft = x * pan.scrollWidth - r.width / 2; });
    }
  });

  // ----- Desktop: click to zoom, move the mouse to look around -----
  function setZoom(on) {
    box.classList.toggle("zoomable", canZoom && !A.video);
    box.classList.toggle("zoomed", !!on);
    if (!on) img.style.transformOrigin = "50% 50%";
  }
  function aim(e) {
    const r = frame.getBoundingClientRect(); // the frame doesn't grow when zoomed
    const x = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100));
    const y = Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100));
    img.style.transformOrigin = `${x}% ${y}%`;
  }
  img.addEventListener("click", e => {
    if (!canZoom) return;
    e.stopPropagation();
    const on = !box.classList.contains("zoomed");
    if (on) aim(e);
    setZoom(on);
  });
  img.addEventListener("mousemove", e => { if (box.classList.contains("zoomed")) aim(e); });
  img.addEventListener("mouseleave", () => setZoom(false));
  thumbs.addEventListener("click", e => {
    const t = e.target.closest(".lb-thumb");
    if (!t) return;
    e.stopPropagation();
    cur = +t.dataset.n; show(); showAddressSoon();
  });

  $("lbClose").onclick = close;
  $("lbPrev").onclick = e => { e.stopPropagation(); step(-1); };
  $("lbNext").onclick = e => { e.stopPropagation(); step(1); };
  box.addEventListener("click", e => { if (e.target === box || e.target.matches(".lb-stage, .lb-row")) close(); });
  document.addEventListener("keydown", e => {
    if (!isOpen()) return;
    if (e.key === "Escape") close();
    if (A.items.length > 1 && !box.classList.contains("listmode")) {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
  });

  return { open, close, followAddress };
})();
