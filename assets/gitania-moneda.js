/* Gitania · Moneda según el idioma (18 dic 2026, local, sin publicar).
   Español: bandera de México y MXN. Inglés: bandera de EE.UU. y USD. Francés: bandera de la UE y EUR.
   Tipo de cambio en tiempo real desde MXN con las mismas fuentes que el precio del oro del día:
   api.frankfurter.dev (base USD) y, si falla, open.er-api.com. Se guarda en localStorage 6 horas.
   Si no hay tipo de cambio, todo se queda en MXN. El cobro en Mercado Pago es en MXN (currency_id "MXN"). */
(function () {
  "use strict";
  var MONEDA = { es: { cod: "MXN", flag: "\uD83C\uDDF2\uD83C\uDDFD", etq: "ES" }, en: { cod: "USD", flag: "\uD83C\uDDFA\uD83C\uDDF8", etq: "EN" }, fr: { cod: "EUR", flag: "\uD83C\uDDEA\uD83C\uDDFA", etq: "FR" } };
  var NOMBRE = { es: { MXN: "pesos mexicanos", USD: "dólares", EUR: "euros" }, en: { MXN: "Mexican pesos", USD: "US dollars", EUR: "euros" }, fr: { MXN: "pesos mexicains", USD: "dollars américains", EUR: "euros" } };
  var NOTA = {
    es: "Precios aproximados en {m}. El cobro se hace en pesos mexicanos (MXN) con Mercado Pago.",
    en: "Approximate prices in {m}. Payment is charged in Mexican pesos (MXN) through Mercado Pago.",
    fr: "Prix approximatifs en {m}. Le paiement est débité en pesos mexicains (MXN) via Mercado Pago."
  };
  var KEY = "gitania_fx_v1", TTL = 6 * 60 * 60 * 1000;
  var fx = null; /* { MXN: 1, USD: usd por mxn, EUR: eur por mxn } */
  var lang = function () { var l = (window.gitaniaLang && window.gitaniaLang()) || document.documentElement.lang || "es"; return MONEDA[l] ? l : "es"; };
  function cod() { return fx ? MONEDA[lang()].cod : "MXN"; }

  function nice(v) {
    if (v < 10) return Math.round(v * 2) / 2;
    return Math.round(v);
  }
  function num(v, dec, loc) { return v.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function fmtCod(mxn, c, l) {
    mxn = Number(mxn);
    if (c === "MXN" || !fx) return "$" + mxn.toLocaleString("es-MX") + " MXN";
    var v = nice(mxn * fx[c]), dec = v % 1 ? 1 : 0;
    if (c === "USD") return "US$" + num(v, dec, "en-US");
    return num(v, dec, "fr-FR") + "\u00a0€";
  }
  function fmt(mxn) { return fmtCod(mxn, cod(), lang()); }
  window.GitaniaMoneda = { fmt: fmt, codigo: cod, tasa: function () { return fx; }, activo: function () { return cod() !== "MXN"; } };

  /* ---------- tipos de cambio ---------- */
  function trae(url) { return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }); }
  function leerCache() { try { var c = JSON.parse(localStorage.getItem(KEY) || "null"); if (c && c.t && Date.now() - c.t < TTL && c.usd > 0 && c.eur > 0) return c; } catch (e) {} return null; }
  function guardar(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function cargar() {
    var c = leerCache();
    if (c) { fx = { MXN: 1, USD: 1 / c.usd, EUR: c.eur / c.usd }; return Promise.resolve(); }
    return trae("https://api.frankfurter.dev/v1/latest?base=USD&symbols=MXN,EUR").then(function (d) {
      var usd = Number(d && d.rates && d.rates.MXN), eur = Number(d && d.rates && d.rates.EUR);
      if (!(usd > 0 && eur > 0)) throw new Error("fx");
      return { usd: usd, eur: eur, src: "frankfurter.dev" };
    }).catch(function () {
      return trae("https://open.er-api.com/v6/latest/USD").then(function (d) {
        var usd = Number(d && d.rates && d.rates.MXN), eur = Number(d && d.rates && d.rates.EUR);
        if (!(usd > 0 && eur > 0)) throw new Error("fx");
        return { usd: usd, eur: eur, src: "open.er-api.com" };
      });
    }).then(function (r) { r.t = Date.now(); guardar(r); fx = { MXN: 1, USD: 1 / r.usd, EUR: r.eur / r.usd }; }, function () { fx = null; });
  }

  /* ---------- precios en el texto ---------- */
  var RE = /(?:(?:US)?\$\s?\d{1,3}(?:[ ,.\u00a0\u202f]\d{3})*(?:[.,]\d{1,2})?|\b\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?)(?:\s?(?:MXN|USD|EUR)\b)?|\b\d+(?:[.,]\d{1,2})?\s?(?:MXN|USD|EUR)\b/g;
  var orig = new WeakMap(), puesto = new WeakMap();
  function valor(txt) {
    var s = txt.replace(/US\$|\$/g, "").replace(/MXN|USD|EUR/g, "").trim();
    s = s.replace(/[ \u00a0\u202f]/g, "");
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    else s = s.replace(",", ".");
    var v = Number(s); return isFinite(v) ? v : null;
  }
  function saltar(n) {
    var p = n.parentNode;
    while (p && p.nodeType === 1) {
      var t = p.tagName;
      if (t === "SCRIPT" || t === "STYLE" || t === "NOSCRIPT" || t === "TEXTAREA" || t === "TITLE" || p.id === "langbar" || p.hasAttribute("data-moneda-no")) return true;
      p = p.parentNode;
    }
    return false;
  }
  function convertirNodo(n) {
    var actual = n.nodeValue;
    if (puesto.has(n) && puesto.get(n) === actual) return;
    var base = actual;
    if (!/\d/.test(base)) { orig.delete(n); return; }
    orig.set(n, base);
    var c = cod(), l = lang();
    if (c === "MXN") return;
    var nuevo = base.replace(RE, function (m) {
      if (/USD|EUR|US\$|€/.test(m)) return m; /* ya convertido */
      if (!/\$|MXN/.test(m) && !/\d[ \u00a0\u202f]\d{3}/.test(m)) return m;
      var v = valor(m); if (v == null || v <= 0) return m;
      return fmtCod(v, c, l);
    });
    if (nuevo !== base) { n.nodeValue = nuevo; puesto.set(n, nuevo); }
  }
  var pendiente = false;
  function recorrer() {
    pendiente = false;
    if (!document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!saltar(n)) convertirNodo(n); }
    atributos();
    etiquetas();
    nota();
  }
  /* la etiqueta «MXN» junto al precio sigue a la moneda mostrada */
  function etiquetas() {
    var c = cod();
    document.querySelectorAll(".precio small").forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, first = null;
      while ((n = w.nextNode())) { if (/MXN|USD|EUR/.test(n.nodeValue)) { first = n; break; } }
      if (!first) return;
      if (first._mxn === undefined) first._mxn = first.nodeValue;
      var nv = c === "EUR" ? first._mxn.replace(/MXN\s*(·)?\s*/, "").trim() : first._mxn.replace(/MXN/, c);
      if (first.nodeValue !== nv) first.nodeValue = nv;
    });
  }
  function atributos() {
    var c = cod();
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (el) {
      ["placeholder", "aria-label", "title"].forEach(function (a) {
        var v = el.getAttribute(a); if (!v || !/\$\s?\d/.test(v) || el.closest("#langbar")) return;
        var k = "_mon" + a; if (el[k] === undefined || el["_monp" + a] !== v) el[k] = v;
        var base = el[k];
        var nv = c === "MXN" ? base : base.replace(RE, function (m) { var x = valor(m); return x > 0 ? fmtCod(x, c, lang()) : m; });
        if (nv !== v) { el.setAttribute(a, nv); el["_monp" + a] = nv; }
      });
    });
  }
  function programar() { if (!pendiente) { pendiente = true; setTimeout(recorrer, 30); } }
  function restaurar() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (puesto.has(n) && puesto.get(n) === n.nodeValue && orig.has(n)) { n.nodeValue = orig.get(n); puesto.delete(n); } }
  }

  /* ---------- nota de cobro en MXN ---------- */
  function nota() {
    var c = cod(), l = lang();
    document.querySelectorAll(".bk-moneda,.moneda-nota").forEach(function (el) {
      if (c === "MXN") { el.hidden = true; return; }
      el.hidden = false; var t = NOTA[l].replace("{m}", NOMBRE[l][c]); if (el.textContent !== t) el.textContent = t;
    });
  }
  function ponerNotas() {
    var anclas = document.querySelectorAll(".precio, [data-t='lecturas.pay'], [data-i18n='lecturas.pay']");
    var hechos = [];
    if (anclas.length > 1) anclas = [anclas[0]]; /* una sola nota por página */
    anclas.forEach(function (a) {
      var cont = a.closest("p") || a;
      if (cont.parentNode.querySelector(":scope > .moneda-nota") || hechos.indexOf(cont.parentNode) > -1) return;
      hechos.push(cont.parentNode);
      var s = document.createElement("p"); s.className = "moneda-nota"; s.hidden = true;
      cont.parentNode.insertBefore(s, cont.nextSibling);
    });
    var bk = document.getElementById("bkDesg") || document.getElementById("bkShip");
    if (bk && !document.querySelector(".bk-moneda")) { var s2 = document.createElement("p"); s2.className = "bk-moneda"; s2.hidden = true; bk.parentNode.insertBefore(s2, bk.nextSibling); }
  }

  /* ---------- banderas en el selector de idioma ---------- */
  function banderas() {
    var bar = document.getElementById("langbar"); if (!bar) return;
    var bs = bar.querySelectorAll(".langbtn");
    bs.forEach(function (b, i) {
      var l = (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase().slice(0, 2);
      if (!MONEDA[l]) l = ["es", "en", "fr"][i];
      if (!MONEDA[l]) return;
      var html = '<span class="lang-flag" aria-hidden="true">' + MONEDA[l].flag + '</span><span class="lang-cod">' + MONEDA[l].etq + ' · ' + MONEDA[l].cod + "</span>";
      if (b.innerHTML !== html) b.innerHTML = html;
      b.setAttribute("aria-label", MONEDA[l].etq + " · " + MONEDA[l].cod);
      b.dataset.moneda = MONEDA[l].cod;
    });
  }
  function css() {
    var s = document.createElement("style");
    s.textContent = '.langbtn .lang-flag{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;font-size:14px;line-height:1;margin-right:4px;vertical-align:-1px}.langbtn .lang-cod{white-space:nowrap}.moneda-nota,.bk-moneda{font-size:12px;opacity:.78;margin:4px 0 0}.moneda-nota[hidden],.bk-moneda[hidden]{display:none}';
    document.head.appendChild(s);
  }

  function iniciar() {
    css(); ponerNotas(); banderas();
    var obs = new MutationObserver(function () { banderas(); programar(); });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("gitania:lang", function () { banderas(); programar(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
    cargar().then(function () { recorrer(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
    setInterval(function () { cargar().then(recorrer); }, 30 * 60 * 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
