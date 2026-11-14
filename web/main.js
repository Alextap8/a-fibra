/* A Fibra · formulario de cobertura (v5)
   No envía nada a ningún servidor: prepara un mensaje que la persona manda por WhatsApp o copia. */
(function () {
  "use strict";
  var cfg = window.AFIBRA || {};
  var form = document.getElementById("cobertura-form");
  if (form) {
    var out = document.getElementById("resultado");
    var err = document.getElementById("error");
    var copiar = document.getElementById("copiar");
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
      document.getElementById("mensaje").textContent = msg;
      var wa = document.getElementById("enviar-wa");
      if (cfg.whatsapp) {
        wa.href = "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(msg);
        wa.removeAttribute("aria-disabled");
      }
      if (copiar) copiar.textContent = "Copiar mensaje";
      out.hidden = false;
      out.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    });
    if (copiar) {
      copiar.addEventListener("click", function () {
        var pre = document.getElementById("mensaje");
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
  // «La quiero» en una tarifa: deja marcada esa opción en el formulario
  var quiero = document.querySelectorAll("[data-interes]");
  for (var i = 0; i < quiero.length; i++) {
    quiero[i].addEventListener("click", function () {
      var v = this.getAttribute("data-interes");
      var cajas = document.querySelectorAll('input[name="interes"]');
      for (var k = 0; k < cajas.length; k++) if (cajas[k].value === v) cajas[k].checked = true;
    });
  }
  var y = document.getElementById("anio");
  if (y) y.textContent = new Date().getFullYear();
})();
