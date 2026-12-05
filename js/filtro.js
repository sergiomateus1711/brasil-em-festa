/* ============================================================
   Brasil em Festa — filtro de festivales por región (Fase 4)
   Brasil es un país de escala continental: quien viaja suele
   elegir una región, no el país entero. Los botones muestran sólo
   las fichas de la región elegida; cada <article> declara la suya
   en el atributo data-region. La elección se recuerda durante la
   sesión (sessionStorage) y un mensaje role="status" anuncia
   cuántas fiestas quedaron visibles.
   ============================================================ */

(function () {
  "use strict";

  var CLAVE = "brasil-em-festa:region";
  var TEXTOS = {
    es: function (n, total) { return "Mostrando " + n + " de " + total + " fiestas."; },
    en: function (n, total) { return "Showing " + n + " of " + total + " festivals."; }
  };

  document.addEventListener("DOMContentLoaded", function () {
    var bloque = document.getElementById("filtro-regiones");
    if (!bloque) return;
    var botones = Array.prototype.slice.call(bloque.querySelectorAll("button[data-region]"));
    var fichas = Array.prototype.slice.call(document.querySelectorAll("article[data-region]"));
    var estado = document.getElementById("filtro-estado");
    var region = "todas";

    try { region = sessionStorage.getItem(CLAVE) || "todas"; } catch (e) { /* sin almacenamiento */ }

    function aplicar(nueva, anunciar) {
      region = nueva;
      var visibles = 0;
      fichas.forEach(function (ficha) {
        var regiones = ficha.getAttribute("data-region").split(" ");
        var mostrar = region === "todas" || regiones.indexOf(region) !== -1;
        ficha.hidden = !mostrar;
        if (mostrar) visibles++;
      });
      botones.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-region") === region));
      });
      var idioma = document.documentElement.lang === "en" ? "en" : "es";
      var texto = TEXTOS[idioma](visibles, fichas.length);
      /* el mensaje sólo se escribe tras una acción para no anunciarlo al cargar */
      if (anunciar || region !== "todas") estado.textContent = texto;
      try { sessionStorage.setItem(CLAVE, region); } catch (e) { /* sin almacenamiento */ }
    }

    botones.forEach(function (boton) {
      boton.addEventListener("click", function () {
        aplicar(boton.getAttribute("data-region"), true);
      });
    });

    document.addEventListener("idioma:cambio", function () {
      if (estado.textContent) aplicar(region, true);
    });

    /* si se llega desde el submenú a una ficha que el filtro tiene oculta,
       se vuelven a mostrar todas para que el destino del enlace exista */
    function revisarAncla() {
      var destino = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      if (destino && destino.hidden) {
        aplicar("todas", true);
        destino.scrollIntoView();
      }
    }
    window.addEventListener("hashchange", revisarAncla);

    bloque.hidden = false;   /* sin JavaScript el filtro no aparece y se ven todas las fichas */
    aplicar(region, false);
    revisarAncla();
  });
})();
