/* COOKIES
   La web no crea cookies propias. El mapa de Google sí puede guardarlas, así que no se carga hasta que se aceptan.
   La elección se guarda en el navegador (localStorage) y se vuelve a preguntar al cabo de un año.
   «Configurar cookies», en el pie, vuelve a abrir el aviso para cambiarla. */
(function () {
  const CLAVE = 'tattooreys-cookies';
  const UN_ANO = 365 * 24 * 60 * 60 * 1000;

  const aviso = document.querySelector('.aviso-cookies');
  const mapa = document.querySelector('.donde__mapa iframe');
  const hueco = document.querySelector('.mapa-aviso');
  if (!aviso || !mapa || !hueco) return;

  // si el navegador no deja guardar (modo privado estricto), la web funciona igual y vuelve a preguntar
  function leer() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE));
      if (guardado && Date.now() - guardado.fecha < UN_ANO) return guardado.valor;
    } catch (e) { /* sin almacenamiento o dato roto */ }
    return null;
  }
  function guardar(valor) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ valor: valor, fecha: Date.now() })); } catch (e) { /* nada */ }
  }

  function ponerMapa(si) {
    if (si && !mapa.hasAttribute('src')) mapa.src = mapa.dataset.src;
    if (!si) mapa.removeAttribute('src');
    mapa.hidden = !si;
    hueco.hidden = si;
  }

  document.addEventListener('click', function (e) {
    const boton = e.target.closest('[data-cookies]');
    if (!boton) return;
    const accion = boton.dataset.cookies;
    if (accion === 'abrir') { aviso.hidden = false; return; }
    guardar(accion);
    ponerMapa(accion === 'si');
    aviso.hidden = true;
  });

  const eleccion = leer();
  ponerMapa(eleccion === 'si');
  aviso.hidden = eleccion !== null;
})();
