/* ============================================================
   Brasil em Festa — cambio de idioma ES / EN
   Cada texto traducible vive en el HTML con dos atributos:
     data-es="texto en español"  data-en="text in English"
   Los atributos alt, title, aria-label y placeholder usan
     data-alt-es / data-alt-en, data-label-es / data-label-en…
   La preferencia se guarda en localStorage y, si no existe,
   se parte del idioma del navegador. Sin JavaScript el sitio
   se muestra completo en español.
   Fase 4: al cambiar de idioma se emite el evento personalizado
   "idioma:cambio", que escuchan los demás módulos dinámicos.
   Fase 5: el idioma también se puede pedir en la dirección
   (?lang=en o ?lang=es). Así cada versión tiene su propia URL,
   que se declara en las etiquetas hreflang y se puede compartir.
   ============================================================ */

(function () {
  "use strict";

  var CLAVE = "brasil-em-festa:idioma";

  function idiomaDeLaUrl() {
    var m = /[?&]lang=(es|en)(?=&|$)/i.exec(window.location.search);
    return m ? m[1].toLowerCase() : null;
  }

  /* refleja el idioma en la barra de direcciones sin recargar la página */
  function actualizarUrl(idioma) {
    if (!window.history || !history.replaceState) return;
    var busqueda = window.location.search.replace(/([?&])lang=(es|en)&?/i, "$1").replace(/[?&]$/, "");
    if (idioma === "en") busqueda += (busqueda ? "&" : "?") + "lang=en";
    history.replaceState(null, "", window.location.pathname + busqueda + window.location.hash);
  }

  function idiomaGuardado() {
    var deUrl = idiomaDeLaUrl();
    if (deUrl) { guardar(deUrl); return deUrl; }
    try {
      var v = localStorage.getItem(CLAVE);
      if (v === "es" || v === "en") return v;
    } catch (e) { /* navegación privada: se ignora */ }
    return (navigator.language || "es").toLowerCase().indexOf("en") === 0 ? "en" : "es";
  }

  function guardar(idioma) {
    try { localStorage.setItem(CLAVE, idioma); } catch (e) { /* sin persistencia */ }
  }

  function aplicar(idioma) {
    document.documentElement.lang = idioma === "en" ? "en" : "es";

    document.querySelectorAll("[data-es][data-en]").forEach(function (el) {
      var texto = el.getAttribute("data-" + idioma);
      /* solo se reescribe lo que cambia: evita recalcular la página al cargar en español */
      if (texto !== null && el.textContent.trim() !== texto) el.textContent = texto;
    });

    ["title", "alt", "aria-label", "placeholder"].forEach(function (attr) {
      var sufijo = attr.replace("aria-", "");
      document.querySelectorAll("[data-" + sufijo + "-es]").forEach(function (el) {
        var v = el.getAttribute("data-" + sufijo + "-" + idioma);
        if (v !== null && el.getAttribute(attr) !== v) el.setAttribute(attr, v);
      });
    });

    var t = document.body.getAttribute("data-titulo-" + idioma);
    if (t) document.title = t;

    document.querySelectorAll(".idioma button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.idioma === idioma));
    });

    /* Fase 4: se avisa al resto de scripts (slider, saludo, filtro) para que
       vuelvan a escribir los textos que ellos mismos generan en el DOM */
    document.dispatchEvent(new CustomEvent("idioma:cambio", { detail: { idioma: idioma } }));
  }

  document.addEventListener("DOMContentLoaded", function () {
    aplicar(idiomaGuardado());
    document.querySelectorAll(".idioma button").forEach(function (boton) {
      boton.addEventListener("click", function () {
        var idioma = boton.dataset.idioma;
        guardar(idioma);
        aplicar(idioma);
        actualizarUrl(idioma);
      });
    });
  });
})();
