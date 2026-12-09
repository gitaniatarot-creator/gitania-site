/* Gitania · Joyería (vista previa): las piezas llegan desde el fondo una a la vez, ligadas al scroll.
   Sin desenfoques. Cada texto está visible del todo o no se muestra. Con "reducir movimiento" todo queda quieto en columna. */
(function () {
  "use strict";
  var body = document.body;
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var QS = new URLSearchParams(location.search), NOLERP = QS.has("nolerp");
  var canvas = document.getElementById("stars"), ctx = canvas.getContext("2d");
  var jy = document.getElementById("joyeria");
  var intro = document.querySelector(".intro"), outro = document.querySelector(".outro"), ring = document.querySelector(".ring");
  var pieces = [].slice.call(document.querySelectorAll(".piece")), caps = [].slice.call(document.querySelectorAll(".cap"));
  var glows = [].slice.call(document.querySelectorAll(".sky .glow"));
  var N = pieces.length, U_INTRO = 1.2, U_PIECE = 2, U_TOTAL = U_INTRO + N * U_PIECE + 1.6;
  var W = 0, H = 0, MOB = false, PW = 300, dpr = 1, stars = [];

  /* ---- estrellas: tres capas con paralaje; nunca detrás del texto visible ---- */
  function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function buildStars() {
    stars = [];
    var n = Math.round(W * H / (MOB ? 5200 : 4200));
    for (var i = 0; i < n; i++) {
      var L = i % 3, r = rnd(i + 7);
      stars.push({ x: rnd(i + 1) * W, y: rnd(i + 3) * H, L: L, r: (L === 0 ? 0.45 : L === 1 ? 0.7 : 1.0) + r * 0.5,
        a: 0.28 + rnd(i + 11) * (L === 2 ? 0.62 : 0.42), c: r > 0.9 ? "255,226,160" : r > 0.75 ? "190,240,235" : "255,250,240" });
    }
  }
  var SPEED = [0.05, 0.12, 0.24], clearRects = [], lastStarKey = "";
  function textRects() {
    var R = [];
    document.querySelectorAll(".fade.on").forEach(function (el) {
      el.querySelectorAll(".label,.title,.body,.btn,li").forEach(function (c) {
        var b = c.getBoundingClientRect(); if (b.width > 1) R.push([b.left - 28, b.top - 22, b.right + 28, b.bottom + 22]);
      });
    });
    return R;
  }
  function drawStars(sy) {
    var key = Math.round(sy) + "|" + clearRects.map(function (r) { return r.map(Math.round).join(","); }).join(";");
    if (key === lastStarKey) return; lastStarKey = key;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], y = s.y - (REDUCE ? 0 : sy * SPEED[s.L]); y = ((y % H) + H) % H;
      var a = s.a, j;
      for (j = 0; j < clearRects.length; j++) {
        var q = clearRects[j], dx = Math.max(q[0] - s.x, 0, s.x - q[2]), dy = Math.max(q[1] - y, 0, y - q[3]);
        var d = Math.sqrt(dx * dx + dy * dy); if (d < 40) a *= d / 40;
      }
      if (a < 0.03) continue;
      ctx.fillStyle = "rgba(" + s.c + "," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.2832); ctx.fill();
    }
  }
  function resize() {
    W = innerWidth; H = innerHeight; MOB = W < 761; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    PW = MOB ? Math.min(W * 0.66, H * 0.40, 300) : Math.min(W * 0.27, H * 0.48, 400);
    pieces.forEach(function (p) { p.style.setProperty("--pw", PW.toFixed(1) + "px"); });
    buildStars(); lastStarKey = ""; dirty = true;
  }
  if (REDUCE) {
    body.classList.add("rm");
    resize(); clearRects = []; drawStars(0);
    addEventListener("resize", function () { resize(); drawStars(0); });
    return;
  }
  body.classList.add("js");

  /* ---- coreografía ---- */
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function sm(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function restPos(i) {
    var side = pieces[i].getAttribute("data-side"), ph = PW * 1.25;
    if (MOB) return { x: W / 2, y: Math.max(84 + ph / 2 + 8, H * 0.36), side: 0 };
    var off = Math.min(W * 0.17, 260);
    return { x: side === "l" ? W / 2 - off : W / 2 + off, y: H * 0.52, side: side === "l" ? -1 : 1 };
  }
  function setOn(el, on) { if (el.classList.contains("on") !== on) { el.classList.toggle("on", on); starsDirty = true; } }
  var target = 0, cur = 0, prevT = performance.now(), dirty = true, starsDirty = true, lastCur = -1;
  function readScroll() {
    var max = Math.max(1, jy.offsetHeight - H);
    target = cl((window.scrollY || 0) / max);
  }
  function update(p) {
    var u = p * U_TOTAL;
    setOn(intro, u < 1.0);
    setOn(outro, u > U_INTRO + N * U_PIECE + 0.1);
    /* anillo de 12 circulitos: arriba del título; al bajar se abre como portal y se desvanece */
    var ib = intro.getBoundingClientRect();
    var ry0 = Math.max(110, ib.top - (MOB ? 78 : 92)), vx = W / 2, vy = H * (MOB ? 0.40 : 0.44);
    var k = sm((u - 1.0) / 0.8), rs = 1 + 5 * Math.pow(cl((u - 1.0) / 0.8), 1.5);
    ring.style.opacity = (1 - k).toFixed(3);
    ring.style.visibility = k > 0.995 ? "hidden" : "visible";
    ring.style.transform = "translate3d(" + ((vx - W / 2) * k).toFixed(1) + "px," + (ry0 + (vy - ry0) * k - H / 2).toFixed(1) + "px,0)";
    ring.style.setProperty("--rr", (56 * rs).toFixed(1) + "px");   /* se abre el radio; los circulitos siguen nítidos */
    for (var i = 0; i < N; i++) {
      var lu = u - U_INTRO - i * U_PIECE, el = pieces[i], cap = caps[i];
      if (lu < 0 || lu > U_PIECE) { el.style.opacity = "0"; el.style.visibility = "hidden"; setOn(cap, false); continue; }
      var R = restPos(i), ph = PW * 1.25;
      var a = cl(lu / 0.9), e = 1 - Math.pow(1 - a, 3);
      var s = 0.08 + 0.92 * e, x = vx + (R.x - vx) * e, y = vy + (R.y - vy) * e, op = cl(a * 5), rot = (1 - e) * R.side * 16;
      y -= (lu - 1.25) * (MOB ? 14 : 26);               /* paralaje suave mientras descansa */
      var l = sm((lu - 1.62) / 0.38);                    /* salida: regresa a la profundidad */
      s *= 1 - 0.72 * l; x += (vx - x) * l * 0.85; y += (H * 0.30 - y) * l * 0.85; rot -= R.side * l * 10;
      op *= 1 - sm((l - 0.7) / 0.3);
      el.style.visibility = op < 0.01 ? "hidden" : "visible";
      el.style.opacity = op.toFixed(3);
      el.style.transform = "translate3d(" + (x - PW / 2).toFixed(1) + "px," + (y - ph / 2).toFixed(1) + "px,0) rotateY(" + rot.toFixed(2) + "deg) scale(" + s.toFixed(4) + ")";
      setOn(cap, lu > 0.92 && lu < 1.62);
    }
    glows[0].style.transform = "translate3d(0," + (-p * 10).toFixed(2) + "vh,0)";
    glows[1].style.transform = "translate3d(0," + (-p * 28).toFixed(2) + "vh,0)";
    glows[2].style.transform = "translate3d(0," + (-p * 46).toFixed(2) + "vh,0)";
    window.__JY = { u: u, p: p };
  }
  function tick(now) {
    var dt = Math.min(64, now - prevT) / 16.667; prevT = now;
    readScroll();
    var kk = NOLERP ? 1 : 1 - Math.pow(1 - 0.12, dt);
    cur += (target - cur) * kk; if (Math.abs(target - cur) < 0.00004) cur = target;
    if (dirty || cur * U_TOTAL < 1.9 || Math.abs(cur - lastCur) > 0.00002) { update(cur); lastCur = cur; dirty = false; }
    if (starsDirty) { clearRects = textRects(); starsDirty = false; lastStarKey = ""; }
    drawStars(window.scrollY || 0);
    requestAnimationFrame(tick);
  }
  /* los textos terminan su transición: recalcular zonas sin estrellas */
  document.addEventListener("transitionend", function () { starsDirty = true; });
  document.addEventListener("gitania:lang", function () { starsDirty = true; dirty = true; });
  addEventListener("resize", resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dirty = true; starsDirty = true; });
  resize(); readScroll(); cur = target; update(cur);
  requestAnimationFrame(tick);
})();
