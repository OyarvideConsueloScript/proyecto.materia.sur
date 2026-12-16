/* Materia Sur — animaciones.js
   Archivo central de las animaciones que necesitan JavaScript (el equivalente de stylesheet.css para el
   movimiento). Las animaciones solo con CSS (tiras, parpadeo, aparición al desplazarse, transiciones)
   siguen en stylesheet.css; acá va únicamente lo que CSS no puede hacer.
   Se carga con <script src="animaciones.js" defer></script> y solo en las páginas que lo necesitan;
   cada página que lo carga declara en su CSP script-src 'self'.
   Reglas: cada módulo busca sus elementos y, si la página no los tiene, no hace nada; no lee ni escribe
   datos, no usa red, no inserta HTML. Sin este script, las páginas siguen funcionando.
   Para sumar una animación: agregar un módulo nuevo más abajo, con el mismo formato. */

/* ---- 01 · Línea de tiempo (lineadetiempo.html) ---------------------------------------------------------
   Cada década se activa solo cuando la persona toca el círculo. Cuando la persona sigue bajando y el
   círculo ya pasó por arriba de la pantalla (o queda fuera por abajo), la década se cierra sola —con la
   misma animación de cierre del CSS— y se borra el país elegido. Queda lista para un nuevo toque.
   En celular (una sola columna) se mide la década entera, para no cerrarla mientras se lee su panel. */
(function () {
  'use strict';
  var decadas = Array.prototype.slice.call(document.querySelectorAll('.decada'));
  if (!decadas.length) { return; }
  var movil = window.matchMedia('(max-width: 820px)');
  var pendiente = false;

  function cerrar(decada) {
    var abre = decada.querySelector('.decada-abre');
    var ninguno = decada.querySelector('input[type="radio"][value=""]');
    if (abre) { abre.checked = false; }
    if (ninguno) { ninguno.checked = true; }
  }

  function revisar() {
    pendiente = false;
    var alto = window.innerHeight || document.documentElement.clientHeight;
    decadas.forEach(function (d) {
      var abre = d.querySelector('.decada-abre');
      if (!abre || !abre.checked) { return; }
      var ref = movil.matches ? d : (d.querySelector('.decada-circulo') || d);
      var r = ref.getBoundingClientRect();
      // pasó por arriba (se sigue bajando) o quedó completamente por debajo de la pantalla
      if (r.bottom < alto * 0.25 || r.top > alto) { cerrar(d); }
    });
  }

  window.addEventListener('scroll', function () {
    if (!pendiente) { pendiente = true; window.requestAnimationFrame(revisar); }
  }, { passive: true });
})();
