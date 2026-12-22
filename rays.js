// Light rays + floating dust for the start page.
// Rays: a small WebGL shader, drawn in square pixels. Dust: a 2D canvas on top.
// Hover makes nearby dust sparkle, click sends a ripple.

(function () {
  // The pixel look of the rays:
  const PIXEL = 4;     // size of one pixel on screen (bigger = chunkier)
  const BLOCK = 1;     // light is worked out per block of this many pixels (1 = every pixel)
  const STEPS = 16;    // number of brightness steps (fewer = more visible dot pattern)
  const DITHER = 1;    // 1 = dot pattern between the steps, 0 = plain bands

  const hero = document.querySelector(".hero");
  const glCanvas = document.getElementById("rays");
  const dustCanvas = document.getElementById("dust");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Rays (WebGL) ----------
  const gl = glCanvas.getContext("webgl", { premultipliedAlpha: false, antialias: false });
  let raysOk = !!gl;
  let uTime, uRes, uSpin;

  if (raysOk) {
    const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
    const fs = `
      precision mediump float;
      uniform vec2 res; uniform float t; uniform float spin;
      uniform vec3 look;                                         // BLOCK, STEPS, DITHER
      // the classic 4x4 dither pattern, 0..1
      float bayer2(vec2 c){ c = mod(floor(c), 2.); return mod(2.*c.x + 3.*c.y, 4.); }
      float bayer(vec2 c){ return (4.*bayer2(c) + bayer2(c/2.) + .5) / 16.; }
      float hash(float n){ return fract(sin(n)*43758.5453); }
      float noise(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash(i),hash(i+1.),f); }
      void main(){
        vec2 uv = (floor(gl_FragCoord.xy / look.x) + .5) * look.x / res;
        vec2 src = vec2(0.5, 1.18);                                // light source above the top edge
        vec2 d = uv - src; d.x *= res.x/res.y;
        float ang = atan(d.x, -d.y);                             // 0 = straight down (the cone never moves)
        float dist = length(d);
        // the ray streaks turn around the downward axis: spin slides them sideways inside the cone
        float a = ang - spin;
        float r = 0.0;
        r += noise(a*7.0  + t*0.12) * 0.5;
        r += noise(a*19.0 - t*0.20) * 0.32;
        r += noise(a*43.0 + t*0.31) * 0.18;
        r = smoothstep(0.25, 0.95, r);
        float spread = smoothstep(0.9, 0.0, abs(ang));           // cone of light around the centre
        float fall = exp(-dist*0.55);
        float core = exp(-pow(abs(ang)*2.2,2.0)) * exp(-dist*0.7) * 0.5; // soft central glow
        float light = (r*spread*fall*0.85 + core) * (1.0 - smoothstep(0.9, 1.6, dist)*0.6);
        vec3 warm = vec3(1.0, 0.86, 0.66);
        float glow = clamp(light * 0.8, 0., 1.);
        glow = floor(glow*look.y + mix(.5, bayer(gl_FragCoord.xy), look.z)) / look.y;
        gl_FragColor = vec4(warm, glow);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) raysOk = false;
    else {
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uTime = gl.getUniformLocation(prog, "t");
      uRes = gl.getUniformLocation(prog, "res");
      uSpin = gl.getUniformLocation(prog, "spin");
      gl.uniform3f(gl.getUniformLocation(prog, "look"), BLOCK, STEPS, DITHER);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
  }
  if (!raysOk) hero.classList.add("no-webgl");

  // ---------- Dust (2D canvas) ----------
  const ctx = dustCanvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const mouse = { x: -9999, y: -9999 };
  const ripples = [];
  let dust = [];

  function makeDust() {
    const count = Math.round(Math.min(160, (W * H) / 9000));
    dust = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.9 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.05 - Math.random() * 0.18,
      tw: Math.random() * Math.PI * 2,
      glow: 0,
      px: 0, py: 0
    }));
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    dustCanvas.width = Math.round(W * dpr); dustCanvas.height = Math.round(H * dpr);
    // the rays are drawn tiny and enlarged by the browser, which makes the pixels crisp and is also lighter to draw
    glCanvas.width = Math.ceil(W / PIXEL); glCanvas.height = Math.ceil(H / PIXEL);
    glCanvas.style.width = glCanvas.width * PIXEL + "px"; glCanvas.style.height = glCanvas.height * PIXEL + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (raysOk) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    makeDust();
  }

  // Moving the mouse sideways gives the rays a push: they turn in that
  // direction and slowly coast to a stop. Where the mouse is doesn't matter.
  let lastX = null, spinVel = 0, spin = 0;
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (lastX !== null) spinVel += ((mouse.x - lastX) / W) * 0.03;
    lastX = mouse.x;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; lastX = null; });
  hero.addEventListener("click", e => {
    if (e.target.closest(".bubble, a, button")) return;
    const r = hero.getBoundingClientRect();
    ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, rad: 0, life: 1 });
  });

  function frame(ms) {
    const t = ms / 1000;
    spinVel = Math.max(-0.01, Math.min(0.01, spinVel)) * 0.95;   // limit, then let it coast to a stop
    if (!reduceMotion) spin += spinVel;

    if (raysOk) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, reduceMotion ? 0 : t);
      gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
      gl.uniform1f(uSpin, spin);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    ctx.clearRect(0, 0, W, H);
    for (const rp of ripples) { rp.rad += 6; rp.life -= 0.018; }
    while (ripples.length && ripples[0].life <= 0) ripples.shift();

    for (const p of dust) {
      if (!reduceMotion) {
        p.x += p.vx; p.y += p.vy; p.tw += 0.03;
        // ripple push
        for (const rp of ripples) {
          const dx = p.x - rp.x, dy = p.y - rp.y, d = Math.hypot(dx, dy);
          if (Math.abs(d - rp.rad) < 30 && d > 0) { const f = 2.2 * rp.life; p.px += dx / d * f; p.py += dy / d * f; p.glow = 1; }
        }
        p.x += p.px; p.y += p.py; p.px *= 0.9; p.py *= 0.9;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
      }
      // sparkle near the mouse
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 130) p.glow = Math.min(1, p.glow + 0.08 * (1 - md / 130));
      p.glow *= 0.97;

      // brighter inside the light cone
      const cone = Math.max(0, 1 - Math.abs(p.x / W - 0.5) * 2.2) * (1 - p.y / H * 0.6);
      const a = 0.15 + cone * 0.45 + 0.25 * Math.sin(p.tw) * 0.5 + p.glow * 0.6;
      const r = p.r * (1 + p.glow * 1.4);
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 226, 184, ${Math.min(a, 1)})`;
      if (p.glow > 0.15) { ctx.shadowColor = "rgba(255,210,150,0.9)"; ctx.shadowBlur = 10 * p.glow; } else ctx.shadowBlur = 0;
      // square "pixels", snapped to whole screen pixels so the edges stay crisp
      const side = Math.max(2, Math.round(r * 2));
      ctx.fillRect(Math.round(p.x - side / 2), Math.round(p.y - side / 2), side, side);
    }
    ctx.shadowBlur = 0;
    for (const rp of ripples) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255, 220, 170, ${rp.life * 0.35})`;
      ctx.lineWidth = 1.5;
      ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
})();
