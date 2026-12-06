/* TRABAJOS POR CATEGORÍAS
   Cada categoría (data-categoria) enseña las primeras fotos de su rejilla (data-limite; 4 si no se indica).
   Con límite 0 la galería empieza cerrada y «Ver más trabajos» la abre.
   «Ver menos» la vuelve a plegar. Si una categoría tiene pocas fotos, el botón no aparece:
   basta con añadir más <li> en el HTML. Sin JavaScript se ven todas las fotos. */
(function () {
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-categoria]').forEach(function (categoria) {
    const valor = parseInt(categoria.dataset.limite, 10);
    const limite = Number.isNaN(valor) ? 4 : valor;
    const rejilla = categoria.querySelector('.categoria__rejilla');
    const boton = categoria.querySelector('.categoria__boton');
    if (!rejilla || !boton) return;

    const fotos = Array.from(rejilla.children);
    if (fotos.length <= limite) return;

    const texto = boton.querySelector('.categoria__boton-texto');
    let abierta = false;

    function pintar() {
      fotos.forEach(function (foto, i) { foto.hidden = !abierta && i >= limite; });
      rejilla.hidden = fotos.every(function (foto) { return foto.hidden; });
      texto.textContent = abierta ? 'Ver menos' : 'Ver más trabajos';
      boton.setAttribute('aria-expanded', abierta ? 'true' : 'false');
    }

    pintar();
    boton.hidden = false;

    boton.addEventListener('click', function () {
      abierta = !abierta;
      pintar();
      // al plegar, si la categoría ha quedado por encima de la pantalla, se vuelve a su título
      if (!abierta && categoria.getBoundingClientRect().top < 0) {
        categoria.scrollIntoView({ block: 'start', behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
      }
    });
  });
})();
