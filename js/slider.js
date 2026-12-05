/* ============================================================
   Brasil em Festa — slider de imágenes (Fase 4)
   Componente reutilizable: cualquier elemento con el atributo
   data-slider se convierte en carrusel. El intervalo se lee de
   data-intervalo (milisegundos).

   - Avance automático con setInterval.
   - Navegación manual: flechas, puntos (creados con JavaScript),
     teclas ← → / Inicio / Fin y gesto de deslizar en pantallas táctiles.
   - Botón Pausar / Reproducir (WCAG 2.2.2: todo movimiento
     automático de más de 5 s debe poder detenerse).
   - Se detiene solo mientras el ratón o el foco están encima,
     cuando la pestaña queda oculta y si el usuario pidió
     «reducir movimiento» en su sistema operativo.
   - Sin JavaScript las imágenes se ven en una tira desplazable.
   ============================================================ */

(function () {
  "use strict";

  var TEXTOS = {
    es: { pausar: "Pausar", reproducir: "Reproducir", de: "de", ir: "Ir a la imagen" },
    en: { pausar: "Pause", reproducir: "Play", de: "of", ir: "Go to image" }
  };

  function idioma() {
    return document.documentElement.lang === "en" ? "en" : "es";
  }

  function dosCifras(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function crearSlider(raiz) {
    var pista = raiz.querySelector(".slider-pista");
    var slides = Array.prototype.slice.call(raiz.querySelectorAll(".slide"));
    var anterior = raiz.querySelector(".slider-flecha.anterior");
    var siguiente = raiz.querySelector(".slider-flecha.siguiente");
    var pausa = raiz.querySelector(".slider-pausa");
    var textoPausa = raiz.querySelector(".texto-pausa");
    var contenedorPuntos = raiz.querySelector(".slider-puntos");
    var contador = raiz.querySelector(".slider-contador b");
    var progreso = raiz.querySelector(".slider-progreso");
    var intervalo = parseInt(raiz.getAttribute("data-intervalo"), 10) || 6000;
    var menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

    var actual = 0;
    var reloj = null;              /* identificador devuelto por setInterval */
    var pausadoPorUsuario = menosMovimiento.matches;
    var retenido = false;          /* ratón o foco encima del slider */
    var puntos = [];

    raiz.classList.add("slider-activo");
    raiz.style.setProperty("--intervalo", intervalo + "ms");

    /* ---- puntos de navegación generados en el DOM ---- */
    slides.forEach(function (slide, i) {
      var punto = document.createElement("button");
      punto.type = "button";
      punto.className = "slider-punto";
      punto.setAttribute("aria-controls", slide.id);
      punto.addEventListener("click", function () { irA(i, true); });
      contenedorPuntos.appendChild(punto);
      puntos.push(punto);
    });

    function rotular() {
      var t = TEXTOS[idioma()];
      slides.forEach(function (slide, i) {
        slide.setAttribute("aria-label", (i + 1) + " " + t.de + " " + slides.length);
        puntos[i].setAttribute("aria-label", t.ir + " " + (i + 1) + " " + t.de + " " + slides.length);
      });
      var detenido = pausadoPorUsuario;
      textoPausa.textContent = detenido ? t.reproducir : t.pausar;
      pausa.classList.toggle("detenido", detenido);
    }

    /* ---- mostrar una diapositiva ---- */
    function irA(indice, manual) {
      actual = (indice + slides.length) % slides.length;   /* vuelve al inicio tras la última */
      pista.style.transform = "translateX(" + (-100 * actual) + "%)";

      slides.forEach(function (slide, i) {
        var visible = i === actual;
        slide.classList.toggle("actual", visible);
        slide.setAttribute("aria-hidden", String(!visible));
        puntos[i].setAttribute("aria-current", visible ? "true" : "false");
      });
      contador.textContent = dosCifras(actual + 1);

      /* si la persona eligió una imagen, el temporizador vuelve a contar desde cero */
      if (manual) arrancar(); else reiniciarProgreso();
    }

    /* ---- reproducción automática con setInterval ---- */
    function arrancar() {
      detener();
      if (pausadoPorUsuario || retenido || document.hidden) {
        raiz.classList.add("en-pausa");
        if (progreso) progreso.classList.remove("corre");
        return;
      }
      raiz.classList.remove("en-pausa");
      reiniciarProgreso();
      reloj = setInterval(function () { irA(actual + 1, false); }, intervalo);
    }

    function detener() {
      clearInterval(reloj);
      reloj = null;
    }

    /* reinicia la barra de progreso (animación CSS de la misma duración) */
    function reiniciarProgreso() {
      if (!progreso) return;
      progreso.classList.remove("corre");
      void progreso.offsetWidth;    /* fuerza el reflujo para reiniciar la animación */
      progreso.classList.add("corre");
    }

    /* mientras la reproducción automática está activa, el lector de pantalla
       no anuncia cada cambio (aria-live="off"); en pausa sí lo hace */
    function actualizarLive() {
      pista.setAttribute("aria-live", pausadoPorUsuario ? "polite" : "off");
    }

    /* ---- eventos ---- */
    anterior.addEventListener("click", function () { irA(actual - 1, true); });
    siguiente.addEventListener("click", function () { irA(actual + 1, true); });

    pausa.addEventListener("click", function () {
      pausadoPorUsuario = !pausadoPorUsuario;
      rotular();
      actualizarLive();
      arrancar();
    });

    raiz.addEventListener("keydown", function (evento) {
      var mapa = { ArrowLeft: actual - 1, ArrowRight: actual + 1, Home: 0, End: slides.length - 1 };
      if (evento.key in mapa) {
        evento.preventDefault();
        irA(mapa[evento.key], true);
      }
    });

    /* pausa temporal con el ratón encima o con el foco dentro */
    raiz.addEventListener("mouseenter", function () { retenido = true; arrancar(); });
    raiz.addEventListener("mouseleave", function () { retenido = false; arrancar(); });
    raiz.addEventListener("focusin", function () { retenido = true; arrancar(); });
    raiz.addEventListener("focusout", function (evento) {
      if (!raiz.contains(evento.relatedTarget)) { retenido = false; arrancar(); }
    });

    /* gesto de deslizar (Pointer Events: ratón, dedo y lápiz) */
    var inicioX = null;
    pista.addEventListener("pointerdown", function (evento) { inicioX = evento.clientX; });
    pista.addEventListener("pointerup", function (evento) {
      if (inicioX === null) return;
      var distancia = evento.clientX - inicioX;
      inicioX = null;
      if (Math.abs(distancia) > 50) irA(distancia < 0 ? actual + 1 : actual - 1, true);
    });
    pista.addEventListener("pointercancel", function () { inicioX = null; });

    /* sin gasto de batería cuando la pestaña no está a la vista */
    document.addEventListener("visibilitychange", arrancar);

    /* si el usuario activa «reducir movimiento» con la página abierta */
    menosMovimiento.addEventListener("change", function (mq) {
      if (mq.matches) { pausadoPorUsuario = true; rotular(); actualizarLive(); arrancar(); }
    });

    document.addEventListener("idioma:cambio", rotular);

    rotular();
    actualizarLive();
    irA(0, false);
    arrancar();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-slider]"), crearSlider);
  });
})();
