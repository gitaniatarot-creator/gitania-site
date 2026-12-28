/* Gitania · Tabulador de envíos de la canastita (18 dic 2026, local, sin publicar).
   Tabla fija por zonas: assets/envios/tabulador.json (precios en MXN, fácil de editar).
   El país se elige con banderita y búsqueda; el código postal se valida por país y, en México, decide la zona del exprés.
   Expone window.GitaniaEnvios para que joyeria.js sume el envío al total y lo mande al cobro. */
(function () {
  "use strict";
  var URL_TABLA = "/assets/envios/tabulador.json";
  var KEY = "gitania_envio_zona_v1";
  var T = null, listo = null;
  var st = { pais: "MX", cp: "", servicio: "estandar", elegido: false };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || "null"); if (sv && typeof sv === "object") { st.pais = sv.pais || "MX"; st.cp = sv.cp || ""; st.servicio = sv.servicio === "expres" ? "expres" : "estandar"; st.elegido = sv.elegido === true; } } catch (e) {}
  var oyentes = [];
  var L = function () { return (window.gitaniaLang && window.gitaniaLang()) || "es"; };
  var S = {
    title: { es: "Envío", en: "Shipping", fr: "Livraison" },
    pais: { es: "País", en: "Country", fr: "Pays" },
    buscar: { es: "Buscar país", en: "Search country", fr: "Chercher un pays" },
    nada: { es: "Sin resultados", en: "No results", fr: "Aucun résultat" },
    cp: { es: "Código postal", en: "Postal code", fr: "Code postal" },
    servicio: { es: "Tipo de envío", en: "Shipping type", fr: "Type de livraison" },
    pideCp: { es: "Escribe tu código postal para ver el envío.", en: "Enter your postal code to see shipping.", fr: "Écris ton code postal pour voir la livraison." },
    cpMal: { es: "Revisa el código postal ({f}).", en: "Check the postal code ({f}).", fr: "Vérifie le code postal ({f})." },
    dias: { es: "{a} a {b} días hábiles aprox.", en: "Approx. {a} to {b} business days", fr: "Environ {a} à {b} jours ouvrés" },
    dias1: { es: "{a} días hábiles aprox.", en: "Approx. {a} business days", fr: "Environ {a} jours ouvrés" },
    incluido: { es: "Incluido", en: "Included", fr: "Incluse" },
    gratis: { es: "Envío estándar incluido en pedidos desde {x} en México.", en: "Standard shipping included on orders from {x} within Mexico.", fr: "Livraison standard incluse dès {x} au Mexique." },
    falta: { es: "Te faltan {x} para el envío estándar incluido en México.", en: "{x} more for included standard shipping within Mexico.", fr: "Encore {x} pour la livraison standard incluse au Mexique." },
    arancel: { es: "El precio no incluye aranceles ni impuestos de importación. Se pagan en tu país al recibir el paquete.", en: "The price does not include customs duties or import taxes. They are paid in your country when the parcel arrives.", fr: "Le prix n'inclut pas les droits de douane ni les taxes d'importation. Ils se paient dans ton pays à la réception du colis." },
    cotizar: { es: "Para este destino cotizamos el envío por WhatsApp.", en: "For this destination we quote shipping on WhatsApp.", fr: "Pour cette destination, nous chiffrons la livraison sur WhatsApp." },
    wa: { es: "Escríbenos por WhatsApp", en: "Message us on WhatsApp", fr: "Écris-nous sur WhatsApp" },
    cargando: { es: "Cargando tarifas…", en: "Loading rates…", fr: "Chargement des tarifs…" },
    error: { es: "No pude cargar las tarifas. Escríbenos por WhatsApp.", en: "Couldn't load rates. Message us on WhatsApp.", fr: "Impossible de charger les tarifs. Écris-nous sur WhatsApp." },
    envio: { es: "Envío", en: "Shipping", fr: "Livraison" }
  };
  function tr(k) { var o = S[k]; return (o && (o[L()] || o.es)) || k; }
  function t3(o) { return o ? (o[L()] || o.es || "") : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function money(n) { var M = window.GitaniaMoneda; return M ? (M.fmtCanasta ? M.fmtCanasta(n) : M.fmt(n)) : "$" + Number(n).toLocaleString("es-MX") + " MXN"; }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function pais(c) { if (!T) return null; for (var i = 0; i < T.paises.length; i++) if (T.paises[i][0] === c) return T.paises[i]; return null; }
  function cpNorm(v) { return String(v || "").toUpperCase().replace(/\s+/g, " ").trim(); }
  function cpValido(p, cp) { if (!p) return false; cp = cpNorm(cp); if (!cp) return false; try { return new RegExp(p[3]).test(cp); } catch (e) { return cp.length >= 3; } }
  function zonaMxExpres(cp) {
    var n = parseInt(String(cp).replace(/\D/g, ""), 10), r = (T.mexicoExpresLejano && T.mexicoExpresLejano.rangos) || [];
    for (var i = 0; i < r.length; i++) if (n >= r[i][0] && n <= r[i][1]) return "mx_expres_lejano";
    return "mx";
  }
  /* Calcula el envío. subtotal = piezas en MXN; subtotal null = hay piezas por cotizar (oro). */
  function calcular(subtotal) {
    var res = { estado: "cargando", pais: st.pais, cp: cpNorm(st.cp), servicio: st.servicio, precio: null, zona: null, dias: null, incluido: false, cotizar: false };
    if (!T) { res.estado = listo === false ? "error" : "cargando"; return res; }
    var p = pais(st.pais) || pais("MX");
    res.pais = p[0]; res.bandera = p[1]; res.paisNombre = t3(p[5]);
    var zonaId = p[2];
    if (!cpNorm(st.cp)) { res.estado = "pide_cp"; res.zona = zonaId; return res; }
    if (!cpValido(p, st.cp)) { res.estado = "cp_invalido"; res.formato = p[4]; return res; }
    if (zonaId === "cotizar") { res.estado = "cotizar"; res.cotizar = true; res.zona = zonaId; return res; }
    if (p[0] === "MX" && st.servicio === "expres") zonaId = zonaMxExpres(st.cp);
    var z = T.zonas[zonaId], tarifa = z && z[st.servicio];
    if (!tarifa && z && st.servicio === "expres" && zonaId === "mx") tarifa = z.expres;
    if (!tarifa || tarifa.precio == null) { res.estado = "cotizar"; res.cotizar = true; return res; }
    res.estado = "ok"; res.zona = zonaId; res.zonaNombre = t3(z.nombre); res.dias = tarifa.dias; res.precioBase = tarifa.precio; res.precio = tarifa.precio;
    var inc = T.envioIncluido || {};
    if (inc.activo && subtotal != null && subtotal >= inc.desde && (inc.paises || ["MX"]).indexOf(p[0]) > -1 && (inc.servicios || ["estandar"]).indexOf(st.servicio) > -1) { res.incluido = true; res.precio = 0; }
    return res;
  }
  function fmtCp(f) { f = f || ""; var m = /^(\d+)( o \d+)? d\u00edgitos$/.exec(f); if (!m || L() === "es") return f; var w = L() === "en" ? "digits" : "chiffres"; return m[1] + (m[2] ? (L() === "en" ? " or " : " ou ") + m[2].replace(/\D/g, "") : "") + " " + w; }
function diasTxt(d) { if (!d) return ""; return d[0] === d[1] ? tr("dias1").replace("{a}", d[0]) : tr("dias").replace("{a}", d[0]).replace("{b}", d[1]); }
  function waUrl(msg) { return "https://wa.me/" + ((T && T.whatsapp) || "5215515245147") + "?text=" + encodeURIComponent(msg || ""); }
  function avisar() { oyentes.forEach(function (f) { try { f(); } catch (e) {} }); }

  /* ---------- interfaz ---------- */
  var root = null, subtotalActual = 0;
  function montar() {
    var ship = document.getElementById("bkShip"); if (!ship || root) return;
    root = document.createElement("div"); root.className = "envz"; root.id = "envZona";
    ship.parentNode.insertBefore(root, ship.nextSibling);
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-pais]"); /* solo las opciones de la lista: <html> también lleva data-pais (país detectado) */
      if (b) { st.pais = b.dataset.pais; st.elegido = true; try { document.dispatchEvent(new CustomEvent("gitania:destino")); } catch (x) {} st.cp = ""; guardar(); render(); syncForm(); avisar(); var cp = root.querySelector(".envz-cp"); if (cp) cp.focus(); return; }
      var s = e.target.closest("[data-serv]");
      if (s) { var cpT = root.querySelector(".envz-cp"); if (cpT && cpT.value !== st.cp) st.cp = cpT.value; st.servicio = s.dataset.serv; guardar(); render(); avisar(); return; }
      if (e.target.closest(".envz-pais-btn")) { abrir(!root.querySelector(".envz-lista").hidden ? false : true); }
    });
    root.addEventListener("input", function (e) {
      if (e.target.classList.contains("envz-buscar")) { filtrar(e.target.value); return; }
      if (e.target.classList.contains("envz-cp")) { st.cp = e.target.value; guardar(); pintarResultado(); syncForm(); avisar(); }
    });
    root.addEventListener("change", function (e) {
      if (e.target.classList && e.target.classList.contains("envz-cp") && e.target.value !== st.cp) { st.cp = e.target.value; guardar(); pintarResultado(); syncForm(); avisar(); }
    });
    root.addEventListener("keydown", function (e) { if (e.key === "Escape") abrir(false); });
    document.addEventListener("click", function (e) { if (root && !root.contains(e.target)) abrir(false); });
    /* el CP del formulario de datos de envío y el del tabulador son el mismo dato */
    var f = document.getElementById("envio");
    if (f && f.elements.cp) {
      f.elements.cp.addEventListener("input", function () { st.cp = f.elements.cp.value; guardar(); var c = root.querySelector(".envz-cp"); if (c && c.value !== st.cp) c.value = st.cp; pintarResultado(); avisar(); });
    }
    render();
  }
  function abrir(si) { var l = root && root.querySelector(".envz-lista"); if (!l) return; l.hidden = !si; root.querySelector(".envz-pais-btn").setAttribute("aria-expanded", si ? "true" : "false"); if (si) { var b = l.querySelector(".envz-buscar"); b.value = ""; filtrar(""); setTimeout(function () { b.focus(); }, 30); } }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function filtrar(q) {
    q = norm(q); var n = 0;
    root.querySelectorAll("[data-pais]").forEach(function (b) { var ok = !q || norm(b.dataset.busca).indexOf(q) > -1; b.hidden = !ok; if (ok) n++; });
    root.querySelector(".envz-nada").hidden = n > 0;
  }
  function syncForm() {
    var f = document.getElementById("envio"); if (!f) return;
    var p = pais(st.pais);
    if (f.elements.cp) {
      if (f.elements.cp.value !== st.cp) f.elements.cp.value = st.cp;
      var mx = st.pais === "MX";
      f.elements.cp.maxLength = mx ? 5 : 12; f.elements.cp.inputMode = mx ? "numeric" : "text";
    }
    var col = f.elements.colonia; if (col && p) { var sp = col.closest("label").querySelector("span"); if (!sp.dataset.es0) sp.dataset.es0 = "1"; }
  }
  function render() {
    if (!root) return;
    if (!T) { root.innerHTML = '<p class="envz-t">' + esc(tr("title")) + '</p><p class="envz-res">' + esc(listo === false ? tr("error") : tr("cargando")) + '</p>'; return; }
    var p = pais(st.pais) || pais("MX"); st.pais = p[0];
    var abierto = root.querySelector(".envz-lista") && !root.querySelector(".envz-lista").hidden;
    var focCp = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("envz-cp");
    var ops = T.paises.map(function (x) {
      var busca = x[0] + " " + x[5].es + " " + (x[5].en || "") + " " + (x[5].fr || "");
      return '<li><button type="button" data-pais="' + x[0] + '" data-busca="' + esc(busca) + '" role="option" aria-selected="' + (x[0] === p[0]) + '"><span class="envz-flag" aria-hidden="true">' + x[1] + '</span>' + esc(t3(x[5])) + '</button></li>';
    }).join("");
    var serv = ["estandar", "expres"].map(function (s) { return '<button type="button" class="envz-serv" data-serv="' + s + '" aria-pressed="' + (st.servicio === s) + '">' + esc(t3(T.servicios[s])) + '</button>'; }).join("");
    root.innerHTML = '<p class="envz-t">' + esc(tr("title")) + '</p>' +
      '<div class="envz-row">' +
      '<div class="envz-f envz-pais"><span class="envz-l" id="envzPaisL">' + esc(tr("pais")) + '</span><button type="button" class="envz-pais-btn" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="envzPaisL"><span class="envz-flag" aria-hidden="true">' + p[1] + '</span><span class="envz-pn">' + esc(t3(p[5])) + '</span><span aria-hidden="true">▾</span></button>' +
      '<div class="envz-lista" hidden><input type="text" class="envz-buscar" placeholder="' + esc(tr("buscar")) + '" aria-label="' + esc(tr("buscar")) + '" autocomplete="off"><ul role="listbox">' + ops + '</ul><p class="envz-nada" hidden>' + esc(tr("nada")) + '</p></div></div>' +
      '<label class="envz-f envz-cpf"><span class="envz-l">' + esc(tr("cp")) + '</span><input type="text" class="envz-cp" value="' + esc(st.cp) + '" autocomplete="postal-code" inputmode="' + (p[0] === "MX" || /^\^?\\d/.test(p[3]) ? "numeric" : "text") + '" maxlength="' + (p[0] === "MX" ? "5" : "12") + '" placeholder="' + esc(p[4]) + '"></label>' +
      '</div>' +
      '<div class="envz-servs" role="group" aria-label="' + esc(tr("servicio")) + '">' + serv + '</div>' +
      '<div class="envz-res" aria-live="polite"></div>';
    if (abierto) abrir(true);
    if (focCp) { var c = root.querySelector(".envz-cp"); c.focus(); try { c.setSelectionRange(c.value.length, c.value.length); } catch (e) {} }
    pintarResultado(); syncForm();
  }
  function pintarResultado() {
    if (!root || !T) return;
    var out = root.querySelector(".envz-res"); if (!out) return;
    var r = calcular(subtotalActual), h = "", p = pais(st.pais);
    var cpEl = root.querySelector(".envz-cp"); if (cpEl) cpEl.setAttribute("aria-invalid", r.estado === "cp_invalido" ? "true" : "false");
    if (r.estado === "pide_cp") h = '<p>' + esc(tr("pideCp")) + '</p>';
    else if (r.estado === "cp_invalido") h = '<p class="envz-mal">' + esc(tr("cpMal").replace("{f}", fmtCp(r.formato))) + '</p>';
    else if (r.estado === "cotizar") h = '<p>' + esc(tr("cotizar")) + ' <a class="envz-wa" href="' + esc(waUrl(waTexto())) + '" target="_blank" rel="noopener">' + esc(tr("wa")) + '</a></p>';
    else if (r.estado === "ok") {
      h = '<p class="envz-precio"><span>' + esc(t3(T.servicios[st.servicio])) + ' · ' + esc(r.paisNombre) + '</span><b>' + (r.incluido ? esc(tr("incluido")) : esc(money(r.precio))) + '</b></p><p class="envz-dias">' + esc(diasTxt(r.dias)) + '</p>';
    }
    var inc = T.envioIncluido || {};
    if (inc.activo && st.pais === "MX" && subtotalActual != null && !(r.estado === "ok" && r.incluido)) h += '<p class="envz-nota">' + esc(subtotalActual > 0 && subtotalActual < inc.desde ? tr("falta").replace("{x}", money(inc.desde - subtotalActual)) : tr("gratis").replace("{x}", money(inc.desde))) + '</p>';
    if (st.pais !== "MX" && r.estado !== "cotizar") h += '<p class="envz-nota envz-arancel">' + esc(tr("arancel")) + '</p>';
    if (st.pais === "AU" || (p && p[2] === "cotizar" && st.pais !== "XX")) { /* ya se muestra el enlace */ }
    out.innerHTML = h;
  }
  function waTexto() { var p = pais(st.pais); return "Hola, quiero cotizar el envío de mi pedido a " + (p ? p[5].es : "") + (st.cp ? ", CP " + cpNorm(st.cp) : "") + "."; }

  function aplicarPaisDetectado() {
    if (st.elegido || !T) return;
    var p = window.GitaniaPais && window.GitaniaPais.codigo ? window.GitaniaPais.codigo() : "";
    if (p && p !== st.pais && pais(p)) {
      st.pais = p;
      st.cp = "";
      render();
      avisar();
    }
  }
  document.addEventListener("gitania:pais", aplicarPaisDetectado);
  function cargar() {
    return fetch(URL_TABLA, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }).then(function (j) { T = j; listo = true; }, function () { listo = false; }).then(function () { aplicarPaisDetectado(); render(); avisar(); });
  }
  window.GitaniaEnvios = {
    calcular: calcular,
    estado: function () { return { pais: st.pais, cp: cpNorm(st.cp), servicio: st.servicio, elegido: st.elegido === true }; },
    pais: function () { var p = pais(st.pais); return p ? { codigo: p[0], bandera: p[1], nombre: p[5], zona: p[2] } : null; },
    cpOk: function () { return cpValido(pais(st.pais), st.cp); },
    tabla: function () { return T; },
    diasTxt: diasTxt,
    waUrl: waUrl,
    setSubtotal: function (s) { subtotalActual = s; pintarResultado(); },
    onChange: function (f) { oyentes.push(f); },
    refrescar: function () { render(); }
  };
  document.addEventListener("gitania:lang", function () { render(); });
  document.addEventListener("gitania:moneda", function () { pintarResultado(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
  cargar();
})();
