/* Libro del catálogo: descripciones en el idioma activo (18 dic 2026).
   Español en textos-catalogo.js; inglés y francés en textos-catalogo-i18n.js.
   joyeria.js lee window.GITANIA_TEXTOS[id] al dibujar cada página y vuelve a dibujar con el evento "gitania:lang",
   así que basta con entregar el texto del idioma activo. No modifica joyeria.js. */
(function () {
  "use strict";
  var ES = window.GITANIA_TEXTOS, I18N = window.GITANIA_TEXTOS_I18N;
  if (!ES || !I18N) return;
  function lang() { try { return (window.gitaniaLang && window.gitaniaLang()) || "es"; } catch (e) { return "es"; } }
  var vista = {};
  Object.keys(ES).forEach(function (id) {
    Object.defineProperty(vista, id, {
      enumerable: true,
      get: function () {
        var l = lang(), t = I18N[id];
        return (l !== "es" && t && t[l]) || ES[id];
      }
    });
  });
  window.GITANIA_TEXTOS = vista;
})();
