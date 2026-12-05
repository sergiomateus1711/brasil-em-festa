/* ============================================================
   Brasil em Festa — menús desplegables (Fase 4)
   «Festivales» y «Gastronomía» tienen un submenú con un enlace
   a cada ficha de la página.

   - Con ratón (escritorio): se abre con el evento mouseover y se
     cierra con mouseout. El cierre espera 300 ms para que el menú
     no desaparezca si el puntero sale un instante del recuadro.
   - Con teclado o pantalla táctil: el botón de la flecha abre y
     cierra el submenú (clic, Enter o Espacio); la flecha abajo
     lleva al primer enlace y Escape lo cierra y devuelve el foco.
   - aria-expanded mantiene informado al lector de pantalla.
   - Sin JavaScript, el CSS muestra el submenú con :hover y
     :focus-within, de modo que nunca queda inaccesible.
   ============================================================ */

(function () {
  "use strict";

  var ESPERA_CIERRE = 300;   /* milisegundos antes de cerrar al salir el ratón */

  document.addEventListener("DOMContentLoaded", function () {
    var desplegables = Array.prototype.slice.call(document.querySelectorAll(".desplegable"));
    if (!desplegables.length) return;

    /* El comportamiento por «pasar el ratón» sólo tiene sentido en
       pantallas anchas con un dispositivo que pueda apuntar sin tocar */
    var conRaton = window.matchMedia("(hover: hover) and (min-width: 900px)");

    function cerrarTodos(excepto) {
      desplegables.forEach(function (d) {
        if (d !== excepto && d._abrir) d._abrir(false);
      });
    }

    desplegables.forEach(function (item) {
      var boton = item.querySelector(".sub-boton");
      var submenu = item.querySelector(".submenu");
      if (!boton || !submenu) return;
      var temporizador = null;

      function abrir(estado) {
        clearTimeout(temporizador);
        boton.setAttribute("aria-expanded", String(estado));
        submenu.classList.toggle("abierto", estado);
        item.classList.toggle("activo", estado);
      }
      item._abrir = abrir;

      function estaAbierto() {
        return boton.getAttribute("aria-expanded") === "true";
      }

      /* ---- ratón: mouseover / mouseout ---- */
      item.addEventListener("mouseover", function () {
        if (!conRaton.matches) return;
        clearTimeout(temporizador);
        if (!estaAbierto()) {
          cerrarTodos(item);
          abrir(true);
        }
      });

      item.addEventListener("mouseout", function (evento) {
        if (!conRaton.matches) return;
        /* mouseout también se dispara al pasar de un hijo a otro dentro
           del mismo menú: sólo se cierra si el puntero salió del <li> */
        if (evento.relatedTarget && item.contains(evento.relatedTarget)) return;
        temporizador = setTimeout(function () { abrir(false); }, ESPERA_CIERRE);
      });

      /* ---- clic, toque o teclado sobre el botón de la flecha ---- */
      boton.addEventListener("click", function () {
        var nuevo = !estaAbierto();
        cerrarTodos(item);
        abrir(nuevo);
      });

      boton.addEventListener("keydown", function (evento) {
        if (evento.key === "ArrowDown") {
          evento.preventDefault();
          abrir(true);
          var primero = submenu.querySelector("a");
          if (primero) primero.focus();
        }
      });

      /* flechas arriba y abajo para recorrer los enlaces del submenú */
      submenu.addEventListener("keydown", function (evento) {
        var enlaces = Array.prototype.slice.call(submenu.querySelectorAll("a"));
        var i = enlaces.indexOf(document.activeElement);
        if (evento.key === "ArrowDown" && i < enlaces.length - 1) {
          evento.preventDefault(); enlaces[i + 1].focus();
        } else if (evento.key === "ArrowUp") {
          evento.preventDefault();
          if (i > 0) enlaces[i - 1].focus(); else boton.focus();
        }
      });

      /* Escape cierra sólo el submenú (no el menú móvil completo) */
      item.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape" && estaAbierto()) {
          evento.stopPropagation();
          abrir(false);
          boton.focus();
        }
      });

      /* si el foco del teclado sale del bloque, el submenú se cierra */
      item.addEventListener("focusout", function (evento) {
        if (evento.relatedTarget && !item.contains(evento.relatedTarget)) abrir(false);
      });

      /* al elegir un destino se cierra (útil en anclas de la misma página) */
      submenu.addEventListener("click", function (evento) {
        if (evento.target.closest("a")) abrir(false);
      });
    });

    /* un clic o toque fuera de cualquier menú cierra los submenús */
    document.addEventListener("click", function (evento) {
      if (!evento.target.closest(".desplegable")) cerrarTodos(null);
    });

    /* al pasar de móvil a escritorio (o al revés) se reinicia el estado */
    conRaton.addEventListener("change", function () { cerrarTodos(null); });
  });
})();
