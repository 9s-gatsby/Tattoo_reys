/* ANILLOS 3D: cada foto de la galería y de El estudio lleva dos anillos dorados que la rodean.
   El anillo de atrás queda detrás de la foto y el de delante cruza por encima de su parte de abajo,
   así parece que la foto flota dentro de un aro. Con el ratón, la foto y los anillos se inclinan
   cada uno a su manera, sin moverse igual. Con «reducir movimiento» se quedan quietos. */
(function () {
  const fotos = document.querySelectorAll('.pieza, .foto');
  if (!fotos.length) return;
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conRaton = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  fotos.forEach(function (t) {
    const foto = t.querySelector(':scope > a');
    if (!foto) return;

    const atras = document.createElement('span');
    atras.className = 'orbita orbita--atras';
    atras.setAttribute('aria-hidden', 'true');
    atras.innerHTML = '<span class="anillo"><i></i></span><span class="anillo anillo--b"></span>';

    const delante = document.createElement('span');
    delante.className = 'orbita orbita--delante';
    delante.setAttribute('aria-hidden', 'true');
    delante.innerHTML = '<span class="anillo anillo--frontal"></span><span class="anillo anillo--b anillo--frontal"></span>';

    t.insertBefore(atras, foto);
    foto.insertAdjacentElement('afterend', delante);

    if (!sinMovimiento && conRaton) {
      t.addEventListener('pointermove', function (e) {
        const r = t.getBoundingClientRect();
        const mx = (e.clientX - r.left) / r.width * 2 - 1;
        const my = (e.clientY - r.top) / r.height * 2 - 1;
        t.style.setProperty('--mx', mx.toFixed(3));
        t.style.setProperty('--my', my.toFixed(3));
      }, { passive: true });
      t.addEventListener('pointerleave', function () {
        t.style.setProperty('--mx', '0');
        t.style.setProperty('--my', '0');
      });
    }
  });
})();
