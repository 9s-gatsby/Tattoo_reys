/* VISOR DE FOTOS
   Al tocar una foto con data-visor="grupo" se abre en grande dentro de la página.
   Se cierra con la X, tocando fuera de la foto, con Esc o deslizando hacia abajo.
   Las flechas (o deslizar a los lados) pasan a la foto anterior o siguiente del mismo grupo.
   Sin JavaScript, cada foto se abre como archivo normal. */
(function () {
  const visor = document.querySelector('.visor');
  if (!visor || typeof visor.showModal !== 'function') return;

  const foto = visor.querySelector('.visor__foto img');
  const texto = visor.querySelector('.visor__texto');
  const contador = visor.querySelector('.visor__contador');
  const anterior = visor.querySelector('.visor__anterior');
  const siguiente = visor.querySelector('.visor__siguiente');
  let grupo = [];
  let actual = 0;
  let origen = null;

  function mostrar(i) {
    actual = (i + grupo.length) % grupo.length;
    const enlace = grupo[actual];
    const miniatura = enlace.querySelector('img');
    foto.src = enlace.href;
    foto.alt = miniatura ? miniatura.alt : '';
    texto.textContent = foto.alt;
    contador.textContent = grupo.length > 1 ? (actual + 1) + ' / ' + grupo.length : '';
    anterior.hidden = siguiente.hidden = grupo.length < 2;
  }

  document.addEventListener('click', function (e) {
    const enlace = e.target.closest('a[data-visor]');
    if (!enlace || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    grupo = Array.from(document.querySelectorAll('a[data-visor="' + enlace.dataset.visor + '"]'));
    origen = enlace;
    mostrar(grupo.indexOf(enlace));
    visor.showModal();
  });

  visor.querySelector('.visor__cerrar').addEventListener('click', function () { visor.close(); });
  anterior.addEventListener('click', function () { mostrar(actual - 1); });
  siguiente.addEventListener('click', function () { mostrar(actual + 1); });

  // tocar fuera de la foto (en el fondo oscuro) cierra
  visor.addEventListener('click', function (e) {
    if (e.target === visor || e.target.classList.contains('visor__foto')) visor.close();
  });

  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(actual - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(actual + 1); }
  });

  // deslizar con el dedo: a los lados cambia de foto, hacia abajo cierra
  let x0 = null, y0 = null;
  foto.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
  foto.addEventListener('pointercancel', function () { x0 = y0 = null; });
  foto.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = y0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrar(actual + (dx < 0 ? 1 : -1));
    else if (dy > 80) visor.close();
  });

  // al cerrar, el foco vuelve a la foto que se abrió
  visor.addEventListener('close', function () {
    foto.removeAttribute('src');
    // se espera un instante: el navegador devuelve el foco por su cuenta y lo pisaría
    if (origen) setTimeout(function () { origen.focus({ preventScroll: true }); }, 0);
  });
})();
