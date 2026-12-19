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
  var KEY = "gitania_fx_v2", TTL = 6 * 60 * 60 * 1000;
  var fx = null; /* unidades de cada moneda por 1 MXN: { MXN: 1, USD: ..., EUR: ..., CAD: ... } */
  var rates = null; /* unidades de cada moneda por 1 USD, tal como vienen de la fuente */
  var lang = function () { var l = (window.gitaniaLang && window.gitaniaLang()) || document.documentElement.lang || "es"; return MONEDA[l] ? l : "es"; };
  function cod() { return fx ? MONEDA[lang()].cod : "MXN"; }

  function nice(v) {
    if (v < 10) return Math.round(v * 2) / 2;
    return Math.round(v);
  }
  function num(v, dec, loc) { return v.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  var SIN_DECIMALES = { JPY: 1, CLP: 1, COP: 1, KRW: 1, IDR: 1, HUF: 1, ISK: 1 };
  function niceMoneda(v, c) {
    if (SIN_DECIMALES[c]) { if (v < 1000) return Math.round(v / 10) * 10; if (v < 10000) return Math.round(v / 50) * 50; if (v < 100000) return Math.round(v / 100) * 100; return Math.round(v / 1000) * 1000; }
    if (v >= 10000) return Math.round(v / 100) * 100;
    if (v >= 1000) return Math.round(v / 10) * 10;
    return nice(v);
  }
  var SIMBOLO = { USD: "US$", CAD: "CA$", AUD: "A$", NZD: "NZ$", EUR: "€", GBP: "£", JPY: "¥", CHF: "CHF\u00a0", BRL: "R$", PEN: "S/\u00a0", UYU: "$U\u00a0", ARS: "AR$", CLP: "CLP\u00a0", COP: "COP\u00a0" };
  function fmtCod(mxn, c, l) {
    mxn = Number(mxn);
    if (c === "MXN" || !fx) return "$" + mxn.toLocaleString("es-MX") + " MXN";
    if (!(fx[c] > 0)) c = fx.USD > 0 ? "USD" : "MXN";
    if (c === "MXN") return "$" + mxn.toLocaleString("es-MX") + " MXN";
    var v = niceMoneda(mxn * fx[c], c), dec = v % 1 ? 1 : 0;
    var loc = c === "EUR" ? "fr-FR" : "en-US", sim = SIMBOLO[c] || c + "\u00a0";
    if (c === "EUR") return num(v, dec, loc) + "\u00a0€";
    return sim + num(v, dec, loc) + (c === "USD" || sim.indexOf(c) > -1 ? "" : "\u00a0" + c);
  }
  function fmt(mxn) { return fmtCod(mxn, cod(), lang()); }
  /* Canastita: la moneda sigue al país de envío elegido (Gitania, 18 dic 2026, 5:20 PM).
     Antes de elegir país, la moneda del idioma, como hasta ahora. */
  var PAIS_MONEDA = { MX: "MXN", US: "USD", CA: "CAD", GB: "GBP", JP: "JPY", AR: "ARS", CL: "CLP", CO: "COP", BR: "BRL", PE: "PEN", UY: "UYU", CH: "CHF", AU: "AUD", NZ: "NZD",
    ES: "EUR", FR: "EUR", DE: "EUR", IT: "EUR", PT: "EUR", NL: "EUR", BE: "EUR", AT: "EUR", IE: "EUR" };
  function destino() {
    var E = window.GitaniaEnvios; if (!E || !E.estado) return null;
    var st = E.estado(); if (!st.elegido) return null;
    var p = E.pais ? E.pais() : null;
    return { pais: st.pais, bandera: p ? p.bandera : "", moneda: PAIS_MONEDA[st.pais] || "USD" };
  }
  function codCanasta() {
    if (!fx) return "MXN";
    var d = destino();
    if (!d) return cod();
    return fx[d.moneda] > 0 ? d.moneda : (fx.USD > 0 ? "USD" : "MXN");
  }
  function banderaCanasta() {
    var d = destino();
    if (d && fx) return d.bandera;
    return fx && cod() !== "MXN" || cod() === "MXN" ? MONEDA[lang()].flag : "";
  }
  function fmtCanasta(mxn) {
    var c = codCanasta(), t = fmtCod(mxn, c, lang());
    var b = banderaCanasta();
    return (b ? b + "\u00a0" : "") + t;
  }
  window.GitaniaMoneda = { fmt: fmt, codigo: cod, tasa: function () { return fx; }, activo: function () { return cod() !== "MXN"; },
    fmtCanasta: fmtCanasta, codigoCanasta: codCanasta, destino: destino };

  /* ---------- tipos de cambio ---------- */
  function trae(url) { return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }); }
  function leerCache() { try { var c = JSON.parse(localStorage.getItem(KEY) || "null"); if (c && c.t && Date.now() - c.t < TTL && c.rates && c.rates.MXN > 0 && c.rates.EUR > 0) return c; } catch (e) {} return null; }
  function guardar(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function fijar(r) {
    rates = r; fx = { MXN: 1 };
    Object.keys(r).forEach(function (k) { var v = Number(r[k]); if (v > 0) fx[k] = v / Number(r.MXN); });
    fx.MXN = 1;
  }
  function cargar() {
    var c = leerCache();
    if (c) { fijar(c.rates); return Promise.resolve(); }
    /* frankfurter primero; si faltan monedas (p. ej. ARS, CLP, COP) o falla, se completa con open.er-api */
    var fr = trae("https://api.frankfurter.dev/v1/latest?base=USD").then(function (d) {
      var r = d && d.rates; if (!r || !(Number(r.MXN) > 0 && Number(r.EUR) > 0)) throw new Error("fx");
      r = Object.assign({ USD: 1 }, r); return r;
    }, function () { return null; });
    var er = null;
    function erApi() { if (!er) er = trae("https://open.er-api.com/v6/latest/USD").then(function (d) { var r = d && d.rates; if (!r || !(Number(r.MXN) > 0 && Number(r.EUR) > 0)) throw new Error("fx"); return Object.assign({ USD: 1 }, r); }); return er; }
    return fr.then(function (r) {
      if (r && r.ARS > 0 && r.CLP > 0 && r.COP > 0) return { rates: r, src: "frankfurter.dev" };
      return erApi().then(function (e) { return { rates: r ? Object.assign({}, r, e) : e, src: r ? "frankfurter.dev + open.er-api.com" : "open.er-api.com" }; }, function () { if (r) return { rates: r, src: "frankfurter.dev" }; throw new Error("fx"); });
    }).then(function (x) { x.t = Date.now(); guardar(x); fijar(x.rates); }, function () { fx = null; rates = null; });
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
      if (t === "SCRIPT" || t === "STYLE" || t === "NOSCRIPT" || t === "TEXTAREA" || t === "TITLE" || p.id === "langbar" || p.id === "basket" || p.hasAttribute("data-moneda-no")) return true;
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
  var NOTA_BK = {
    es: "{b} Precios aproximados en {m}. El cobro se hace en pesos mexicanos (MXN) con Mercado Pago{t}.",
    en: "{b} Approximate prices in {m}. Payment is charged in Mexican pesos (MXN) through Mercado Pago{t}.",
    fr: "{b} Prix approximatifs en {m}. Le paiement est débité en pesos mexicains (MXN) via Mercado Pago{t}."
  };
  var NOMBRE_M = { CAD: { es: "dólares canadienses", en: "Canadian dollars", fr: "dollars canadiens" }, GBP: { es: "libras esterlinas", en: "pounds sterling", fr: "livres sterling" },
    JPY: { es: "yenes", en: "yen", fr: "yens" }, ARS: { es: "pesos argentinos", en: "Argentine pesos", fr: "pesos argentins" }, CLP: { es: "pesos chilenos", en: "Chilean pesos", fr: "pesos chiliens" },
    COP: { es: "pesos colombianos", en: "Colombian pesos", fr: "pesos colombiens" }, BRL: { es: "reales", en: "reais", fr: "réals" }, PEN: { es: "soles", en: "soles", fr: "sols" },
    UYU: { es: "pesos uruguayos", en: "Uruguayan pesos", fr: "pesos uruguayens" }, CHF: { es: "francos suizos", en: "Swiss francs", fr: "francs suisses" },
    AUD: { es: "dólares australianos", en: "Australian dollars", fr: "dollars australiens" }, NZD: { es: "dólares neozelandeses", en: "New Zealand dollars", fr: "dollars néo-zélandais" } };
  function nombreMoneda(c, l) { return (NOMBRE[l] && NOMBRE[l][c]) || (NOMBRE_M[c] && NOMBRE_M[c][l]) || c; }
  function notaCanasta() {
    var el = document.querySelector(".bk-moneda"); if (!el) return;
    var c = codCanasta(), l = lang();
    if (c === "MXN") { el.hidden = true; return; }
    var totalMxn = Number(el.dataset.totalMxn || 0);
    var t = totalMxn > 0 ? (l === "en" ? ": total " : l === "fr" ? " : total " : ": total ") + "$" + totalMxn.toLocaleString("es-MX") + " MXN" : "";
    var txt = NOTA_BK[l].replace("{b}", banderaCanasta()).replace("{m}", nombreMoneda(c, l)).replace("{t}", t);
    el.hidden = false; if (el.textContent !== txt) el.textContent = txt;
  }
  function nota() {
    var c = cod(), l = lang();
    notaCanasta();
    document.querySelectorAll(".moneda-nota").forEach(function (el) {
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
    document.addEventListener("gitania:destino", function () { programar(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
  document.addEventListener("gitania:lang", function () { banderas(); programar(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
    cargar().then(function () { recorrer(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
    setInterval(function () { cargar().then(recorrer); }, 30 * 60 * 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
