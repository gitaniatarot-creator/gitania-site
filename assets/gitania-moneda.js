/* Gitania · Pais, moneda y configuracion regional (27 dic 2026).
   Detecta el pais del visitante independientemente del idioma elegido:
   1) Parametro de prueba ?pais=US o ?pais=MX
   2) Cache en sessionStorage (6 h)
   3) Endpoint de solo lectura https://gitania-pagos.netlify.app/api/pais (Netlify edge geo)
   4) Heuristica de zona horaria mientras llega la respuesta o si falla.
   EE. UU. (en cualquier idioma, incluido ES): USD, linea 988 en espanol/ingles/frances y envio a EE. UU.
   Mexico: MXN, Linea de la Vida 800 911 2000 y configuracion mexicana actual.
   Otros paises: comportamiento actual segun idioma (ES MXN, EN USD, FR EUR).
   Si el visitante pulsa una bandera de idioma, la moneda pasa a seguir a esa bandera durante la sesion.
   Banderas de idioma: se conservan las elegidas por Gitania (MX para ES, US para EN, UE para FR).
   Tipo de cambio en tiempo real desde MXN: api.frankfurter.dev y respaldo open.er-api.com (cache 6 h).
   El cobro en Mercado Pago se procesa en MXN (currency_id "MXN"). */
(function () {
  "use strict";
  var MONEDA = {
    es: { cod: "MXN", flag: "\uD83C\uDDF2\uD83C\uDDFD", etq: "ES" },
    en: { cod: "USD", flag: "\uD83C\uDDFA\uD83C\uDDF8", etq: "EN" },
    fr: { cod: "EUR", flag: "\uD83C\uDDEA\uD83C\uDDFA", etq: "FR" }
  };
  var NOMBRE = {
    es: { MXN: "pesos mexicanos", USD: "dólares estadounidenses (USD)", EUR: "euros" },
    en: { MXN: "Mexican pesos", USD: "US dollars (USD)", EUR: "euros" },
    fr: { MXN: "pesos mexicains", USD: "dollars américains (USD)", EUR: "euros" }
  };
  var NOTA = {
    es: "Precios aproximados en {m}. El cobro se procesa en pesos mexicanos (MXN) con Mercado Pago.",
    en: "Approximate prices in {m}. Payment is processed in Mexican pesos (MXN) through Mercado Pago.",
    fr: "Prix approximatifs en {m}. Le paiement est traité en pesos mexicains (MXN) via Mercado Pago."
  };
  var CRISIS_US = {
    short: {
      es: "Si necesitas apoyo profesional, en Estados Unidos puedes llamar gratis al 988 y presionar 2, o enviar AYUDA por mensaje de texto al 988, las 24 horas.",
      en: "If you need professional support in the United States, call or text 988 for free, 24/7.",
      fr: "Si tu as besoin d'un soutien professionnel aux États-Unis, appelle ou envoie un SMS au 988 gratuitement, 24 h/24."
    },
    post: {
      es: "Las lecturas de Gitania son un espacio de reflexión y acompañamiento. No sustituyen la atención psicológica ni médica. Si necesitas apoyo en Estados Unidos, llama gratis al 988 y presiona 2, o envía AYUDA por texto al 988 (24 h).",
      en: "Gitania's readings are a space for reflection and accompaniment. They do not replace psychological or medical care. If you need support in the United States, call or text 988 for free (24/7).",
      fr: "Les lectures de Gitania sont un espace de réflexion et d'accompagnement. Elles ne remplacent pas un suivi psychologique ni médical. Si tu as besoin de soutien aux États-Unis, appelle ou envoie un SMS au 988 gratuitement (24 h/24)."
    }
  };
  var HERO_F3_US = {
    es: "Envíos a Estados Unidos y Canadá (3 a 5 días hábiles)",
    en: "Shipping to the US and Canada (3 to 5 business days)",
    fr: "Livraison aux États-Unis et au Canada (3 à 5 jours ouvrés)"
  };

  var KEY = "gitania_fx_v2", TTL = 6 * 60 * 60 * 1000;
  var PAIS_KEY = "gitania_pais_v1", PAIS_API = "https://gitania-pagos.netlify.app/api/pais";
  var fx = null; /* unidades de cada moneda por 1 MXN */
  var rates = null; /* unidades de cada moneda por 1 USD */

  /* ---------- deteccion de pais ---------- */
  var TZ_MX = {
    "America/Mexico_City": 1, "America/Cancun": 1, "America/Merida": 1, "America/Monterrey": 1,
    "America/Matamoros": 1, "America/Chihuahua": 1, "America/Ciudad_Juarez": 1, "America/Ojinaga": 1,
    "America/Mazatlan": 1, "America/Bahia_Banderas": 1, "America/Hermosillo": 1, "America/Tijuana": 1
  };
  var TZ_US = {
    "America/New_York": 1, "America/Chicago": 1, "America/Denver": 1, "America/Los_Angeles": 1,
    "America/Phoenix": 1, "America/Anchorage": 1, "Pacific/Honolulu": 1, "America/Detroit": 1,
    "America/Boise": 1, "America/Juneau": 1, "America/Nome": 1, "America/Adak": 1,
    "America/Sitka": 1, "America/Yakutat": 1, "America/Metlakatla": 1, "America/Menominee": 1
  };
  function paisPorZona() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (TZ_MX[tz]) return "MX";
      if (TZ_US[tz] || /^America\/(Indiana|Kentucky|North_Dakota)\//.test(tz) || /^US\//.test(tz)) return "US";
    } catch (e) {}
    return "";
  }
  function leerOverride() {
    try {
      var q = new URLSearchParams(location.search).get("pais");
      if (!q) return "";
      q = q.trim().toUpperCase();
      if (q === "AUTO" || q === "CLEAR") { try { sessionStorage.removeItem(PAIS_KEY); } catch (e) {} return ""; }
      return /^[A-Z]{2}$/.test(q) ? q : "";
    } catch (e) { return ""; }
  }
  function leerPaisCache() {
    try {
      var c = JSON.parse(sessionStorage.getItem(PAIS_KEY) || "null");
      if (c && c.t && Date.now() - c.t < TTL && /^[A-Z]{2}$/.test(c.pais || "")) return c.pais;
    } catch (e) {}
    return "";
  }
  function guardarPaisCache(p) {
    try { sessionStorage.setItem(PAIS_KEY, JSON.stringify({ pais: p, t: Date.now() })); } catch (e) {}
  }

  var paisOverride = leerOverride();
  var paisCache = paisOverride ? "" : leerPaisCache();
  var pais = paisOverride || paisCache || paisPorZona();
  function marcarPais() {
    try { document.documentElement.dataset.pais = pais || ""; } catch (e) {}
  }
  marcarPais();

  var paisPromesa = null;
  function detectarPais() {
    if (paisPromesa) return paisPromesa;
    if (paisOverride || paisCache) {
      paisPromesa = Promise.resolve(pais);
      return paisPromesa;
    }
    paisPromesa = fetch(PAIS_API, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
      .then(function (d) {
        var c = d && typeof d.country === "string" ? d.country.trim().toUpperCase() : "";
        if (/^[A-Z]{2}$/.test(c)) {
          guardarPaisCache(c);
          if (c !== pais) {
            pais = c;
            marcarPais();
            recorrer();
            try { document.dispatchEvent(new CustomEvent("gitania:pais", { detail: { pais: pais } })); } catch (e) {}
            try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {}
          }
        }
        return pais;
      }, function () { return pais; });
    return paisPromesa;
  }

  window.GitaniaPais = {
    codigo: function () { return pais; },
    esUS: function () { return pais === "US"; },
    esMX: function () { return pais === "MX"; },
    listo: function () { return detectarPais(); }
  };

  var lang = function () {
    var l = (window.gitaniaLang && window.gitaniaLang()) || document.documentElement.lang || "es";
    return MONEDA[l] ? l : "es";
  };
  var MANUAL_KEY = "gitania_moneda_manual_v1";
  var manual = (function () {
    try {
      if (new URLSearchParams(location.search).get("pais")) { sessionStorage.removeItem(MANUAL_KEY); return false; }
      return sessionStorage.getItem(MANUAL_KEY) === "1";
    } catch (e) { return false; }
  })();
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("#langbar .langbtn, #langbarTop .langbtn") : null;
    if (!b) return;
    manual = true;
    try { sessionStorage.setItem(MANUAL_KEY, "1"); } catch (e) {}
    setTimeout(function () {
      recorrer();
      try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {}
    }, 0);
  }, true);
  function cod() {
    if (!fx) return "MXN";
    if (manual) return MONEDA[lang()].cod;
    if (pais === "US") return "USD";
    if (pais === "MX") return "MXN";
    return MONEDA[lang()].cod;
  }

  function nice(v) {
    if (v < 10) return Math.round(v * 2) / 2;
    return Math.round(v);
  }
  function num(v, dec, loc) { return v.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  var SIN_DECIMALES = { JPY: 1, CLP: 1, COP: 1, KRW: 1, IDR: 1, HUF: 1, ISK: 1 };
  function niceMoneda(v, c) {
    if (SIN_DECIMALES[c]) {
      if (v < 1000) return Math.round(v / 10) * 10;
      if (v < 10000) return Math.round(v / 50) * 50;
      if (v < 100000) return Math.round(v / 100) * 100;
      return Math.round(v / 1000) * 1000;
    }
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

  /* Canastita: la moneda sigue al pais de envio elegido. Antes de elegir pais, sigue al pais detectado o al idioma. */
  var PAIS_MONEDA = {
    MX: "MXN", US: "USD", CA: "CAD", GB: "GBP", JP: "JPY", AR: "ARS", CL: "CLP", CO: "COP", BR: "BRL",
    PE: "PEN", UY: "UYU", CH: "CHF", AU: "AUD", NZ: "NZD",
    ES: "EUR", FR: "EUR", DE: "EUR", IT: "EUR", PT: "EUR", NL: "EUR", BE: "EUR", AT: "EUR", IE: "EUR"
  };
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
    if (manual) return MONEDA[lang()].flag;
    if (pais === "US") return "\uD83C\uDDFA\uD83C\uDDF8";
    if (pais === "MX") return "\uD83C\uDDF2\uD83C\uDDFD";
    return fx && cod() !== "MXN" || cod() === "MXN" ? MONEDA[lang()].flag : "";
  }
  function fmtCanasta(mxn) {
    var c = codCanasta(), t = fmtCod(mxn, c, lang());
    var b = banderaCanasta();
    return (b ? b + "\u00a0" : "") + t;
  }
  window.GitaniaMoneda = {
    fmt: fmt, codigo: cod, tasa: function () { return fx; }, activo: function () { return cod() !== "MXN"; },
    fmtCanasta: fmtCanasta, codigoCanasta: codCanasta, destino: destino, pais: function () { return pais; }
  };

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
    var fr = trae("https://api.frankfurter.dev/v1/latest?base=USD").then(function (d) {
      var r = d && d.rates; if (!r || !(Number(r.MXN) > 0 && Number(r.EUR) > 0)) throw new Error("fx");
      return Object.assign({ USD: 1 }, r);
    }, function () { return null; });
    var er = null;
    function erApi() {
      if (!er) er = trae("https://open.er-api.com/v6/latest/USD").then(function (d) {
        var r = d && d.rates; if (!r || !(Number(r.MXN) > 0 && Number(r.EUR) > 0)) throw new Error("fx");
        return Object.assign({ USD: 1 }, r);
      });
      return er;
    }
    return fr.then(function (r) {
      if (r && r.ARS > 0 && r.CLP > 0 && r.COP > 0) return { rates: r, src: "frankfurter.dev" };
      return erApi().then(function (e) {
        return { rates: r ? Object.assign({}, r, e) : e, src: r ? "frankfurter.dev + open.er-api.com" : "open.er-api.com" };
      }, function () { if (r) return { rates: r, src: "frankfurter.dev" }; throw new Error("fx"); });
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
      if (t === "SCRIPT" || t === "STYLE" || t === "NOSCRIPT" || t === "TEXTAREA" || t === "TITLE" || t === "FOOTER" || p.id === "langbar" || p.id === "langbarTop" || p.id === "basket" || p.hasAttribute("data-moneda-no") || p.classList.contains("moneda-nota") || p.classList.contains("bk-moneda") || (t === "A" && /^(tel:|https:\/\/wa\.me)/i.test(p.getAttribute("href") || ""))) return true;
      p = p.parentNode;
    }
    return false;
  }
  function convertirNodo(n) {
    var actual = n.nodeValue;
    var base;
    if (puesto.has(n) && puesto.get(n) === actual && orig.has(n)) {
      base = orig.get(n);
    } else {
      base = actual;
      if (!/\d/.test(base)) { orig.delete(n); puesto.delete(n); return; }
      orig.set(n, base);
      puesto.delete(n);
    }
    var c = cod(), l = lang();
    if (c === "MXN") {
      if (actual !== base) { n.nodeValue = base; puesto.delete(n); }
      return;
    }
    var nuevo = base.replace(RE, function (m) {
      if (/USD|EUR|US\$|€/.test(m)) return m;
      if (!/\$|MXN/.test(m)) return m;
      var v = valor(m); if (v == null || v <= 0) return m;
      return fmtCod(v, c, l);
    });
    if (nuevo !== actual) { n.nodeValue = nuevo; puesto.set(n, nuevo); }
  }

  /* ---------- linea de crisis y textos regionales ---------- */
  function esTextoUS(txt) {
    return txt === CRISIS_US.short.es || txt === CRISIS_US.short.en || txt === CRISIS_US.short.fr ||
      txt === CRISIS_US.post.es || txt === CRISIS_US.post.en || txt === CRISIS_US.post.fr;
  }
  function crisis() {
    document.querySelectorAll(".care, .disclaimer, .post-disclaimer").forEach(function (el) {
      var dl = el.closest("[data-lang]");
      var elLang = (dl && dl.getAttribute("data-lang")) || lang();
      if (!MONEDA[elLang]) elLang = "es";
      var cur = el.textContent;
      if (!el._mxCrisis) el._mxCrisis = {};
      if (!esTextoUS(cur) && /800\s*911\s*2000|Línea de la Vida/i.test(cur)) {
        el._mxCrisis[elLang] = cur;
      }
      if (!el._mxCrisis[elLang]) return;
      if (pais === "US") {
        var esPost = el.classList.contains("post-disclaimer");
        var target = esPost ? CRISIS_US.post[elLang] : CRISIS_US.short[elLang];
        if (target && cur !== target) el.textContent = target;
      } else if (cur !== el._mxCrisis[elLang]) {
        el.textContent = el._mxCrisis[elLang];
      }
    });
  }
  function joyeriaEnvioHero() {
    var el = document.querySelector('[data-s="hero.f3"]');
    if (!el) return;
    var l = lang();
    var cur = el.textContent;
    if (!el._mxHero) el._mxHero = {};
    var esUsTxt = cur === HERO_F3_US.es || cur === HERO_F3_US.en || cur === HERO_F3_US.fr;
    if (!esUsTxt) el._mxHero[l] = cur;
    if (pais === "US") {
      var target = HERO_F3_US[l] || HERO_F3_US.es;
      if (cur !== target) el.textContent = target;
    } else if (el._mxHero[l] && cur !== el._mxHero[l]) {
      el.textContent = el._mxHero[l];
    }
  }

  var pendiente = false;
  function recorrer() {
    pendiente = false;
    if (!document.body) return;
    crisis();
    joyeriaEnvioHero();
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!saltar(n)) convertirNodo(n); }
    atributos();
    etiquetas();
    nota();
  }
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
        var v = el.getAttribute(a); if (!v || !/\$\s?\d/.test(v) || el.closest("#langbar, #langbarTop")) return;
        var k = "_mon" + a; if (el[k] === undefined || el["_monp" + a] !== v) el[k] = v;
        var base = el[k];
        var nv = c === "MXN" ? base : base.replace(RE, function (m) { var x = valor(m); return x > 0 ? fmtCod(x, c, lang()) : m; });
        if (nv !== v) { el.setAttribute(a, nv); el["_monp" + a] = nv; }
      });
    });
  }
  function programar() { if (!pendiente) { pendiente = true; setTimeout(recorrer, 30); } }

  /* ---------- nota de cobro en MXN ---------- */
  var NOTA_BK = {
    es: "{b} Precios aproximados en {m}. El cobro se procesa en pesos mexicanos (MXN) con Mercado Pago{t}.",
    en: "{b} Approximate prices in {m}. Payment is processed in Mexican pesos (MXN) through Mercado Pago{t}.",
    fr: "{b} Prix approximatifs en {m}. Le paiement est traité en pesos mexicains (MXN) via Mercado Pago{t}."
  };
  var NOMBRE_M = {
    CAD: { es: "dólares canadienses", en: "Canadian dollars", fr: "dollars canadiens" },
    GBP: { es: "libras esterlinas", en: "pounds sterling", fr: "livres sterling" },
    JPY: { es: "yenes", en: "yen", fr: "yens" },
    ARS: { es: "pesos argentinos", en: "Argentine pesos", fr: "pesos argentins" },
    CLP: { es: "pesos chilenos", en: "Chilean pesos", fr: "pesos chiliens" },
    COP: { es: "pesos colombianos", en: "Colombian pesos", fr: "pesos colombiens" },
    BRL: { es: "reales", en: "reais", fr: "réals" },
    PEN: { es: "soles", en: "soles", fr: "sols" },
    UYU: { es: "pesos uruguayos", en: "Uruguayan pesos", fr: "pesos uruguayens" },
    CHF: { es: "francos suizos", en: "Swiss francs", fr: "francs suisses" },
    AUD: { es: "dólares australianos", en: "Australian dollars", fr: "dollars australiens" },
    NZD: { es: "dólares neozelandeses", en: "New Zealand dollars", fr: "dollars néo-zélandais" }
  };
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
      el.hidden = false;
      var t = NOTA[l].replace("{m}", nombreMoneda(c, l));
      if (el.textContent !== t) el.textContent = t;
    });
  }
  function ponerNotas() {
    var lista = [];
    document.querySelectorAll(".form-pago button.gt-buy").forEach(function (a) { lista.push(a); });
    document.querySelectorAll("[data-t='lecturas.pay'], [data-i18n='lecturas.pay']").forEach(function (a) { lista.push(a); });
    document.querySelectorAll(".precio").forEach(function (a) { lista.push(a); });
    var hechos = [];
    lista.forEach(function (a) {
      var cont = a.closest("p") || a;
      var parent = cont.parentNode;
      if (!parent) return;
      var sec = a.closest("section, .card") || parent;
      if (hechos.indexOf(sec) > -1) return;
      if (sec.querySelector(".moneda-nota")) { hechos.push(sec); return; }
      hechos.push(sec);
      var s = document.createElement("p"); s.className = "moneda-nota"; s.hidden = true;
      parent.insertBefore(s, cont.nextSibling);
    });
    var bk = document.getElementById("bkDesg") || document.getElementById("bkShip");
    if (bk && !document.querySelector(".bk-moneda")) {
      var s2 = document.createElement("p"); s2.className = "bk-moneda"; s2.hidden = true;
      bk.parentNode.insertBefore(s2, bk.nextSibling);
    }
  }

  /* ---------- banderas en el selector de idioma ---------- */
  function banderas() {
    document.querySelectorAll("#langbar, #langbarTop").forEach(function (bar) {
      var bs = bar.querySelectorAll(".langbtn");
      bs.forEach(function (b, i) {
        var l = (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase().slice(0, 2);
        if (!MONEDA[l]) l = ["es", "en", "fr"][i];
        if (!MONEDA[l]) return;
        var html = '<span class="lang-flag" aria-hidden="true">' + MONEDA[l].flag + '</span><span class="lang-cod">' + MONEDA[l].etq + "</span>";
        if (b.innerHTML !== html) b.innerHTML = html;
        b.setAttribute("aria-label", MONEDA[l].etq);
      });
    });
  }
  function css() {
    var s = document.createElement("style");
    s.textContent = '.langbtn .lang-flag{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;font-size:14px;line-height:1;margin-right:4px;vertical-align:-1px}.langbtn .lang-cod{white-space:nowrap}.moneda-nota,.bk-moneda{font-size:12px;opacity:.78;margin:6px 0 0}.moneda-nota[hidden],.bk-moneda[hidden]{display:none}';
    document.head.appendChild(s);
  }

  function iniciar() {
    css(); ponerNotas(); banderas(); crisis(); joyeriaEnvioHero();
    var obs = new MutationObserver(function () { banderas(); programar(); });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("gitania:destino", function () { programar(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
    document.addEventListener("gitania:lang", function () { banderas(); programar(); try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {} });
    Promise.all([cargar(), detectarPais()]).then(function () {
      recorrer();
      try { document.dispatchEvent(new CustomEvent("gitania:moneda")); } catch (e) {}
    });
    setInterval(function () { cargar().then(recorrer); }, 30 * 60 * 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
