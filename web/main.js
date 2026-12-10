/* A Fibra · comportamiento de la web (v6)
   1. Formulario de cobertura: no envía nada a ningún servidor; prepara un mensaje que la persona manda
      por WhatsApp o copia.
   2. Movimiento: entradas al bajar, línea de avance de la cabecera, sección activa del menú, preguntas que
      se abren con suavidad y botón para parar el dibujo de la portada.
   Sin este archivo la web se ve entera y funciona: solo pierde el formulario y esos detalles. */
(function () {
  "use strict";
  window.AFIBRA_OK = true;
  var cfg = window.AFIBRA || {};
  var raiz = document.documentElement;
  var calma = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var $ = function (id) { return document.getElementById(id); };
  var cada = function (lista, fn) { Array.prototype.forEach.call(lista, fn); };
  var quieto = function () { return calma.matches || raiz.classList.contains("quieto"); };

  /* ---------- 1. Formulario ---------- */
  var form = $("cobertura-form");
  if (form) {
    var out = $("resultado");
    var err = $("error");
    var copiar = $("copiar");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var nombre = (d.get("nombre") || "").trim();
      var tel = (d.get("telefono") || "").trim();
      var direccion = (d.get("direccion") || "").trim();
      var interes = d.getAll("interes");
      var faltan = [];
      if (!nombre) faltan.push("tu nombre");
      if (!tel) faltan.push("un teléfono");
      if (!direccion) faltan.push("la dirección");
      if (!d.get("privacidad")) faltan.push("aceptar la política de privacidad");
      if (faltan.length) {
        err.textContent = "Falta " + faltan.join(", ") + ".";
        err.hidden = false;
        out.hidden = true;
        return;
      }
      err.hidden = true;
      var msg = "Hola, soy " + nombre + ". Quiero saber qué me llega en " + direccion + ".";
      if (interes.length) msg += "\nMe interesa: " + interes.join(", ") + ".";
      msg += "\nMi teléfono es el " + tel + ".";
      $("mensaje").textContent = msg;
      var wa = $("enviar-wa");
      if (cfg.whatsapp) {
        wa.href = "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(msg);
        wa.removeAttribute("aria-disabled");
      }
      if (copiar) copiar.textContent = "Copiar mensaje";
      out.hidden = false;
      out.scrollIntoView({ behavior: quieto() ? "auto" : "smooth", block: "nearest" });
    });
    if (copiar) {
      copiar.addEventListener("click", function () {
        var pre = $("mensaje");
        var hecho = function () { copiar.textContent = "Mensaje copiado"; };
        var seleccionar = function () {
          var r = document.createRange(); r.selectNodeContents(pre);
          var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
          copiar.textContent = "Mensaje seleccionado: cópialo";
        };
        try {
          navigator.clipboard.writeText(pre.textContent).then(hecho, seleccionar);
        } catch (e) { seleccionar(); }
      });
    }
  }
  // «La quiero» en una tarifa: deja marcada esa opción en el formulario y la señala un momento
  cada(document.querySelectorAll("[data-interes]"), function (boton) {
    boton.addEventListener("click", function () {
      var v = boton.getAttribute("data-interes");
      cada(document.querySelectorAll('input[name="interes"]'), function (caja) {
        if (caja.value !== v) return;
        caja.checked = true;
        var chip = caja.parentNode;
        chip.classList.remove("marcada");
        void chip.offsetWidth; // reinicia la animación si ya se había marcado antes
        chip.classList.add("marcada");
      });
    });
  });
  var anio = $("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- 2. Movimiento ---------- */
  // 2.1 Botón para parar el dibujo de la portada (y, con él, el resto de animaciones). Se recuerda en este navegador.
  var pausa = $("pausa");
  var CLAVE = "afibra-quieto";
  function poner(parado) {
    raiz.classList.toggle("quieto", parado);
    var texto = parado ? "Reanudar la animación" : "Parar la animación";
    pausa.setAttribute("aria-pressed", parado ? "true" : "false");
    pausa.setAttribute("aria-label", texto);
    pausa.title = texto;
  }
  if (pausa && !calma.matches) {
    pausa.hidden = false;
    poner(raiz.classList.contains("quieto"));
    pausa.addEventListener("click", function () {
      var parado = !raiz.classList.contains("quieto");
      poner(parado);
      try {
        if (parado) localStorage.setItem(CLAVE, "1"); else localStorage.removeItem(CLAVE);
      } catch (e) { /* sin almacenamiento: vale solo para esta visita */ }
    });
  }

  // 2.2 Entradas al bajar por la página, y pausa de lo que no se ve
  // (la clase «js» la pone la propia página al cargar, y solo si no se ha pedido menos movimiento; sin ella no hay
  // nada escondido y no hace falta revelar nada)
  var porVer = document.querySelectorAll("[data-ver]");
  var hayOjo = "IntersectionObserver" in window;
  var conEntradas = raiz.classList.contains("js");
  if (hayOjo) {
    if (conEntradas) {
      var ojo = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("visto"); ojo.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      cada(porVer, function (el) { ojo.observe(el); });
    }
    // Los dibujos solo se mueven mientras se ven. El de la portada empieza su secuencia cuando asoma de verdad
    // (en el móvil, por encima de la barra de llamar), así nadie se la pierde por tenerla más abajo.
    var estrecho = window.matchMedia && window.matchMedia("(max-width: 620px)").matches;
    var guarda = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { e.target.classList.toggle("fuera", !e.isIntersecting); });
    }, { rootMargin: estrecho ? "0px 0px -96px 0px" : "0px 0px -40px 0px" });
    cada(document.querySelectorAll(".paisaje, .opcion .vista"), function (el) { guarda.observe(el); });
  } else {
    raiz.classList.remove("js"); // navegador sin IntersectionObserver: todo a la vista desde el principio
  }

  // 2.3 Al bajar: línea de avance de la cabecera, sombra cuando la cabecera se despega del principio y, en el
  // menú, la sección por la que va la persona (la que cruza una línea imaginaria algo por encima de media pantalla).
  // Se calcula aquí, y no con IntersectionObserver, para que funcione igual cuando la web va dentro de un marco.
  var cab = document.querySelector(".cabecera");
  var linea = document.querySelector(".avance");
  var aviso = document.querySelector(".borrador");
  var menu = [];
  cada(document.querySelectorAll('.cabecera .enlaces a[href^="#"]'), function (a) {
    var s = $(a.getAttribute("href").slice(1));
    if (s) menu.push({ enlace: a, seccion: s });
  });
  var marcado = null;
  var enCola = false;
  function medir() {
    enCola = false;
    // primero se mide todo y después se cambia: así el navegador no recalcula la página dos veces
    var y = window.pageYOffset || raiz.scrollTop || 0;
    var alto = window.innerHeight;
    var max = raiz.scrollHeight - alto;
    var umbral = (aviso ? aviso.offsetHeight : 0) + 6;
    var actual = null;
    for (var i = 0; i < menu.length; i++) {
      var r = menu[i].seccion.getBoundingClientRect();
      if (r.top <= alto * 0.45 && r.bottom > alto * 0.45) { actual = menu[i].enlace; break; }
    }
    if (linea) linea.style.setProperty("--avance", max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : "0");
    if (cab) cab.classList.toggle("pegada", y > umbral);
    if (actual !== marcado) {
      if (marcado) marcado.removeAttribute("aria-current");
      if (actual) actual.setAttribute("aria-current", "true");
      marcado = actual;
    }
  }
  function pedir() { if (!enCola) { enCola = true; window.requestAnimationFrame(medir); } }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  window.addEventListener("load", pedir);
  medir();

  // 2.4 Preguntas: se abren y se cierran con suavidad
  cada(document.querySelectorAll(".preguntas details"), function (d) {
    var s = d.querySelector("summary");
    var r = d.querySelector(".resp");
    if (!s || !r || !r.animate) return;
    var anim = null;
    s.addEventListener("click", function (e) {
      if (quieto()) return; // sin animación: el navegador lo abre y lo cierra como siempre
      e.preventDefault();
      var desde = d.open ? r.getBoundingClientRect().height : 0;
      if (anim) { anim.onfinish = null; anim.cancel(); anim = null; }
      var abrir = !d.open || d.classList.contains("cerrando");
      d.classList.toggle("cerrando", !abrir);
      if (abrir) d.open = true;
      var hasta = abrir ? r.scrollHeight : 0;
      var esta = r.animate(
        [{ height: desde + "px", opacity: abrir ? 0.2 : 1 }, { height: hasta + "px", opacity: abrir ? 1 : 0 }],
        { duration: abrir ? 340 : 240, easing: abrir ? "cubic-bezier(.2,.7,.2,1)" : "ease-in", fill: "both" }
      );
      anim = esta;
      esta.onfinish = function () {
        if (!abrir) { d.open = false; d.classList.remove("cerrando"); }
        esta.cancel(); // suelta la altura fija: la respuesta vuelve a medir lo que mide su texto
        if (anim === esta) anim = null;
      };
    });
  });
})();
