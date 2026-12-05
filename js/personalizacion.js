/* ============================================================
   Brasil em Festa — mensajes personalizados y navegación
   adaptada al visitante (Fase 4)

   1. Saludo de bienvenida (sólo en Inicio) construido con el DOM:
      cambia según la hora local (mañana, tarde, noche), el idioma
      elegido (ES / EN) e incluye el saludo brasileño en portugués.
      Si el visitante escribe su nombre, se guarda en localStorage
      y se usa en las siguientes visitas.
   2. Reloj de Brasília: muestra la hora de Brasil y la diferencia
      con la zona horaria del visitante (se actualiza con setInterval).
   3. «Próxima fiesta»: calcula las fechas del calendario festivo
      brasileño del año en curso (el Carnaval depende de la Pascua)
      y añade al menú principal un acceso directo a la fiesta más
      cercana, con los días que faltan. En Inicio, además, marca esa
      fiesta en la cinta del calendario.
   ============================================================ */

(function () {
  "use strict";

  var CLAVE_NOMBRE = "brasil-em-festa:nombre";
  var DIA = 86400000;

  var T = {
    es: {
      franjas: { manana: "Buenos días", tarde: "Buenas tardes", noche: "Buenas noches" },
      pt:      { manana: "Bom dia!", tarde: "Boa tarde!", noche: "Boa noite!" },
      sugerencias: {
        manana: ["Buen momento para planear: revise el calendario y reserve con tiempo.", "Ver el calendario", "#calendario"],
        tarde:  ["¿Ya sabe qué fiesta quiere vivir? Compare las cinco antes de decidir.", "Comparar festivales", "festivales.html"],
        noche:  ["Hora de cenar: descubra qué se come en cada fiesta.", "Ir a la gastronomía", "gastronomia.html"]
      },
      hoy: "Hoy es",
      brasilia: "En Brasília son las",
      mas: function (h) { return h + (h === 1 ? " hora más" : " horas más") + " que en su zona"; },
      menos: function (h) { return h + (h === 1 ? " hora menos" : " horas menos") + " que en su zona"; },
      igual: "la misma hora que en su zona",
      proxima: "Próxima fiesta:",
      enCurso: "¡se celebra ahora!",
      faltan: function (d) { return d === 1 ? "falta 1 día" : "faltan " + d + " días"; },
      menu: "Próxima:",
      menuAhora: "Ahora:",
      dias: function (d) { return d === 0 ? "hoy" : d + " d"; },
      preguntaNombre: "¿Cómo quiere que lo saludemos?",
      guardar: "Guardar",
      cambiar: "Cambiar nombre",
      olvidar: "Olvidar mi nombre",
      marca: "Próxima",
      marcaAhora: "Ahora"
    },
    en: {
      franjas: { manana: "Good morning", tarde: "Good afternoon", noche: "Good evening" },
      pt:      { manana: "Bom dia!", tarde: "Boa tarde!", noche: "Boa noite!" },
      sugerencias: {
        manana: ["A good time to plan: check the calendar and book early.", "See the calendar", "#calendario"],
        tarde:  ["Already know which festival you want to live? Compare all five first.", "Compare festivals", "festivales.html"],
        noche:  ["Dinner time: find out what is eaten at each festival.", "Go to the food page", "gastronomia.html"]
      },
      hoy: "Today is",
      brasilia: "In Brasília it is",
      mas: function (h) { return h + (h === 1 ? " hour ahead" : " hours ahead") + " of your time zone"; },
      menos: function (h) { return h + (h === 1 ? " hour behind" : " hours behind") + " your time zone"; },
      igual: "the same time as your time zone",
      proxima: "Next festival:",
      enCurso: "happening right now!",
      faltan: function (d) { return d === 1 ? "1 day to go" : d + " days to go"; },
      menu: "Next:",
      menuAhora: "Now:",
      dias: function (d) { return d === 0 ? "today" : d + " d"; },
      preguntaNombre: "What name should we greet you by?",
      guardar: "Save",
      cambiar: "Change name",
      olvidar: "Forget my name",
      marca: "Next",
      marcaAhora: "Now"
    }
  };

  /* ---------------- utilidades ---------------- */

  function idioma() {
    return document.documentElement.lang === "en" ? "en" : "es";
  }

  /* Formato regional: si el navegador ya usa ese idioma se respeta su
     variante (en-GB escribe «16 November», en-US «November 16») */
  function localeVisitante() {
    var lang = idioma();
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return nav.toLowerCase().indexOf(lang) === 0 ? nav : (lang === "en" ? "en-US" : "es-CO");
  }

  function leerNombre() {
    try { return localStorage.getItem(CLAVE_NOMBRE) || ""; } catch (e) { return ""; }
  }
  function guardarNombre(valor) {
    try {
      if (valor) localStorage.setItem(CLAVE_NOMBRE, valor);
      else localStorage.removeItem(CLAVE_NOMBRE);
    } catch (e) { /* navegación privada: el saludo funciona igual, sin recordar */ }
  }

  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;     /* textContent: nunca se interpreta HTML */
    return el;
  }

  function franjaHoraria(hora) {
    if (hora >= 5 && hora < 12) return "manana";
    if (hora >= 12 && hora < 19) return "tarde";
    return "noche";
  }

  function soloFecha(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  /* ---------------- calendario festivo ---------------- */

  /* Domingo de Pascua (algoritmo de Meeus/Jones/Butcher) */
  function pascua(anio) {
    var a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
    var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mes = Math.floor((h + l - 7 * m + 114) / 31);
    var dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(anio, mes - 1, dia);
  }

  function sumarDias(fecha, n) {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + n);
  }

  /* n-ésimo domingo de un mes (n = 2 → segundo domingo) */
  function domingoDelMes(anio, mes, n) {
    var primero = new Date(anio, mes, 1);
    var desfase = (7 - primero.getDay()) % 7;
    return new Date(anio, mes, 1 + desfase + 7 * (n - 1));
  }

  function ultimoDomingo(anio, mes) {
    var ultimo = new Date(anio, mes + 1, 0);
    return sumarDias(ultimo, -ultimo.getDay());
  }

  function fiestasDelAnio(anio) {
    var p = pascua(anio);
    var parintinsDomingo = ultimoDomingo(anio, 5);
    var cirio = domingoDelMes(anio, 9, 2);
    return [
      /* sábado a martes de Carnaval: 50 a 47 días antes de Pascua */
      { id: "carnaval", nombre: "Carnaval", inicio: sumarDias(p, -50), fin: sumarDias(p, -47) },
      { id: "festas-juninas", nombre: "Festas Juninas", inicio: new Date(anio, 5, 1), fin: new Date(anio, 5, 30) },
      { id: "parintins", nombre: "Festival de Parintins", inicio: sumarDias(parintinsDomingo, -2), fin: parintinsDomingo },
      { id: "bumba-meu-boi", nombre: "Bumba Meu Boi", inicio: new Date(anio, 5, 13), fin: new Date(anio, 7, 31) },
      { id: "farroupilha", nombre: "Semana Farroupilha", inicio: new Date(anio, 8, 14), fin: new Date(anio, 8, 20) },
      { id: "cirio-de-nazare", nombre: "Círio de Nazaré", inicio: cirio, fin: cirio }
    ];
  }

  /* la fiesta en curso o, si no hay ninguna, la que empieza antes */
  function proximaFiesta(hoy) {
    var candidatas = fiestasDelAnio(hoy.getFullYear()).concat(fiestasDelAnio(hoy.getFullYear() + 1))
      .filter(function (f) { return f.fin >= hoy; })
      .sort(function (a, b) { return a.inicio - b.inicio; });
    var f = candidatas[0];
    f.enCurso = f.inicio <= hoy;
    f.dias = f.enCurso ? 0 : Math.round((f.inicio - hoy) / DIA);
    return f;
  }

  /* ---------------- reloj de Brasília ---------------- */

  function horaEn(zona, fecha) {
    var partes = new Intl.DateTimeFormat("en-GB", {
      timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(fecha);
    var h = 0, m = 0;
    partes.forEach(function (p) {
      if (p.type === "hour") h = parseInt(p.value, 10);
      if (p.type === "minute") m = parseInt(p.value, 10);
    });
    return { h: h, m: m };
  }

  function textoBrasilia(t) {
    var ahora = new Date();
    var br = horaEn("America/Sao_Paulo", ahora);
    var minutosBr = br.h * 60 + br.m;
    var minutosLocal = ahora.getHours() * 60 + ahora.getMinutes();
    var diferencia = Math.round((minutosBr - minutosLocal) / 60);
    if (diferencia > 12) diferencia -= 24;
    if (diferencia < -12) diferencia += 24;
    var hora = (br.h < 10 ? "0" : "") + br.h + ":" + (br.m < 10 ? "0" : "") + br.m;
    var comparacion = diferencia === 0 ? t.igual : (diferencia > 0 ? t.mas(diferencia) : t.menos(-diferencia));
    return t.brasilia + " " + hora + " (" + comparacion + ")";
  }

  /* ---------------- 1. saludo de bienvenida ---------------- */

  function pintarBienvenida(caja, editando) {
    var t = T[idioma()];
    var ahora = new Date();
    var franja = franjaHoraria(ahora.getHours());
    var nombre = leerNombre();
    var sugerencia = t.sugerencias[franja];
    var fiesta = proximaFiesta(soloFecha(ahora));

    caja.textContent = "";           /* se vacía y se reconstruye con nodos */
    caja.className = "bienvenida franja-" + franja;

    var saludoPt = crear("p", "saludo-pt", t.pt[franja]);
    saludoPt.lang = "pt";
    caja.appendChild(saludoPt);

    var saludo = crear("p", "saludo");
    saludo.setAttribute("aria-live", "polite");
    saludo.appendChild(crear("strong", null, t.franjas[franja] + (nombre ? ", " + nombre : "") + "."));
    saludo.appendChild(document.createTextNode(" " + sugerencia[0] + " "));
    var enlace = crear("a", null, sugerencia[1]);
    enlace.href = sugerencia[2];
    saludo.appendChild(enlace);
    caja.appendChild(saludo);

    var fecha = ahora.toLocaleDateString(localeVisitante(), { weekday: "long", day: "numeric", month: "long" });
    var meta = crear("p", "saludo-meta");
    meta.appendChild(crear("span", null, t.hoy + " " + fecha));
    var reloj = crear("span", "saludo-reloj", textoBrasilia(t));
    meta.appendChild(reloj);
    caja.appendChild(meta);

    var proxima = crear("p", "saludo-proxima");
    proxima.appendChild(crear("span", "etiqueta", t.proxima));
    var enlaceFiesta = crear("a", null, fiesta.nombre);
    enlaceFiesta.href = "festivales.html#" + fiesta.id;
    enlaceFiesta.lang = "pt";
    proxima.appendChild(enlaceFiesta);
    var fechaFiesta = fiesta.inicio.toLocaleDateString(localeVisitante(), { day: "numeric", month: "long", year: "numeric" });
    proxima.appendChild(document.createTextNode(" · " + (fiesta.enCurso ? t.enCurso : t.faltan(fiesta.dias) + " (" + fechaFiesta + ")")));
    caja.appendChild(proxima);

    /* formulario o botones para el nombre */
    if (!nombre || editando) {
      var form = crear("form", "saludo-form");
      var etiqueta = crear("label", null, t.preguntaNombre);
      etiqueta.htmlFor = "nombre-visitante";
      var campo = document.createElement("input");
      campo.id = "nombre-visitante";
      campo.type = "text";
      campo.maxLength = 30;
      campo.autocomplete = "given-name";
      campo.value = nombre;
      var boton = crear("button", "boton boton-chico", t.guardar);
      boton.type = "submit";
      form.appendChild(etiqueta);
      form.appendChild(campo);
      form.appendChild(boton);
      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        /* se limpian espacios y caracteres de control antes de guardar */
        var limpio = campo.value.replace(/[\u0000-\u001F<>]/g, "").trim().slice(0, 30);
        guardarNombre(limpio);
        pintarBienvenida(caja, false);
        var nuevo = caja.querySelector(".saludo strong");
        if (nuevo) { nuevo.tabIndex = -1; nuevo.focus(); }
      });
      caja.appendChild(form);
      if (editando) campo.focus();
    } else {
      var acciones = crear("p", "saludo-acciones");
      var cambiar = crear("button", "enlace-boton", t.cambiar);
      cambiar.type = "button";
      cambiar.addEventListener("click", function () { pintarBienvenida(caja, true); });
      var olvidar = crear("button", "enlace-boton", t.olvidar);
      olvidar.type = "button";
      olvidar.addEventListener("click", function () { guardarNombre(""); pintarBienvenida(caja, false); });
      acciones.appendChild(cambiar);
      acciones.appendChild(olvidar);
      caja.appendChild(acciones);
    }

    caja.hidden = false;
  }

  /* ---------------- 3. navegación: próxima fiesta ---------------- */

  function pintarMenuProxima() {
    var lista = document.querySelector(".menu-lista");
    if (!lista) return;
    var t = T[idioma()];
    var fiesta = proximaFiesta(soloFecha(new Date()));

    var item = lista.querySelector(".nav-proxima");
    if (!item) {
      item = crear("li", "nav-proxima");
      lista.appendChild(item);
    }
    item.textContent = "";
    var enlace = crear("a");
    enlace.href = "festivales.html#" + fiesta.id;
    enlace.appendChild(crear("span", "chispa"));
    enlace.lastChild.setAttribute("aria-hidden", "true");
    enlace.appendChild(document.createTextNode(fiesta.enCurso ? t.menuAhora : t.menu));
    var nombre = crear("span", null, fiesta.nombre);
    nombre.lang = "pt";
    enlace.appendChild(nombre);
    var dias = crear("small", "dias", t.dias(fiesta.dias));
    enlace.appendChild(dias);
    enlace.title = fiesta.enCurso ? t.enCurso : t.faltan(fiesta.dias);
    item.appendChild(enlace);

    /* en la cinta del calendario de Inicio se marca la misma fiesta */
    Array.prototype.forEach.call(document.querySelectorAll(".cinta [data-fiesta]"), function (art) {
      var marca = art.querySelector(".marca-proxima");
      if (marca) art.removeChild(marca);
      art.classList.remove("es-proxima");
      if (art.getAttribute("data-fiesta") === fiesta.id) {
        art.classList.add("es-proxima");
        art.insertBefore(crear("span", "marca-proxima", fiesta.enCurso ? t.marcaAhora : t.marca), art.firstChild);
      }
    });
  }

  /* ---------------- arranque ---------------- */

  document.addEventListener("DOMContentLoaded", function () {
    var caja = document.getElementById("bienvenida");

    pintarMenuProxima();
    if (caja) pintarBienvenida(caja, false);

    document.addEventListener("idioma:cambio", function () {
      pintarMenuProxima();
      if (caja) pintarBienvenida(caja, !!caja.querySelector(".saludo-form") && !!leerNombre());
    });

    /* cada 30 s se actualiza el reloj de Brasília; si cambia la franja
       horaria (por ejemplo, de la tarde a la noche) se rehace el saludo */
    if (caja) {
      var franjaActual = franjaHoraria(new Date().getHours());
      setInterval(function () {
        var franja = franjaHoraria(new Date().getHours());
        if (franja !== franjaActual) {
          franjaActual = franja;
          if (!caja.contains(document.activeElement)) pintarBienvenida(caja, false);
        } else {
          var reloj = caja.querySelector(".saludo-reloj");
          if (reloj) reloj.textContent = textoBrasilia(T[idioma()]);
        }
      }, 30000);
    }
  });
})();
