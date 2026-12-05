/* ============================================================
   Brasil em Festa — menú adaptable (Fase 3)
   En pantallas menores de 900 px el menú se pliega tras un botón.
   - aria-expanded informa a los lectores de pantalla si está abierto.
   - La tecla Escape lo cierra y devuelve el foco al botón.
   - Sin JavaScript la clase "js" no existe y el menú se ve completo.
   ============================================================ */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var boton = document.querySelector(".menu-boton");
    var menu = document.getElementById(boton ? boton.getAttribute("aria-controls") : "");
    if (!boton || !menu) return;

    function abrir(estado) {
      boton.setAttribute("aria-expanded", String(estado));
      menu.classList.toggle("abierto", estado);
    }

    boton.addEventListener("click", function () {
      abrir(boton.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
        abrir(false);
        boton.focus();
      }
    });

    /* al elegir un enlace (por ejemplo un ancla de la misma página) el menú se cierra */
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) abrir(false);
    });

    /* si la ventana pasa a escritorio, se reinicia el estado */
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches) abrir(false);
    });
  });
})();
