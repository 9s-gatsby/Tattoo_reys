/* EFECTOS DE LA PÁGINA
   1. La cabecera se vuelve oscura al bajar.
   2. En el móvil, el botón «Menú» abre y cierra el menú.
   3. Las secciones de más abajo aparecen suavemente al llegar a ellas.
   4. Polvo dorado en la portada (pocas partículas, y menos en móvil).
   5. Los adornos de la portada se mueven un poco al bajar (atributo data-desplaza).
   Si la persona tiene activado «reducir movimiento» en su sistema, no se hace el polvo dorado
   y las secciones aparecen sin animación. Nada de esto retrasa la entrada: la portada se ve al instante. */
(function () {
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* aparatos con pocos recursos (en el móvil, con poca memoria o pocos núcleos): se marca «ahorro»
     y el CSS quita solo las animaciones más pesadas. Los navegadores que no informan esto suponen un equipo normal. */
  const tactil = window.matchMedia('(pointer: coarse)').matches;
  const memoria = navigator.deviceMemory || 8;           // en GB (Chrome y Edge lo dicen; Safari no)
  const nucleos = navigator.hardwareConcurrency || 8;
  const ahorro = memoria <= 2 || (tactil && (memoria <= 4 || nucleos <= 4));
  if (ahorro) document.documentElement.classList.add('ahorro');

  /* 1. cabecera */
  const cabecera = document.querySelector('.cabecera');
  function revisarCabecera() { cabecera.classList.toggle('con-fondo', window.scrollY > 24); }
  if (cabecera) {
    revisarCabecera();
    window.addEventListener('scroll', revisarCabecera, { passive: true });
  }

  /* 2. menú del móvil */
  const boton = document.querySelector('.menu-boton');
  const menu = document.getElementById('menu');
  if (boton && menu && cabecera) {
    function abrir(si) {
      cabecera.classList.toggle('menu-abierto', si);
      boton.setAttribute('aria-expanded', si ? 'true' : 'false');
    }
    boton.addEventListener('click', function () { abrir(boton.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') { abrir(false); boton.focus(); }
    });
    document.addEventListener('click', function (e) { if (!cabecera.contains(e.target)) abrir(false); });
  }

  /* 3. apariciones */
  const aparecen = document.querySelectorAll('[data-aparece]');
  if (!('IntersectionObserver' in window) || sinMovimiento) {
    aparecen.forEach(function (el) { el.classList.add('visible'); });
  } else {
    const observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); observador.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
    aparecen.forEach(function (el) { observador.observe(el); });
  }

  /* 3b. el enlace del menú de la sección que se ve queda marcado (aria-current="true") */
  const enlacesMenu = document.querySelectorAll('.menu a[href^="#"]');
  if ('IntersectionObserver' in window && enlacesMenu.length) {
    const seccionesMenu = Array.from(enlacesMenu).map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    const marcar = function (id) {
      enlacesMenu.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    const vigilante = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) marcar(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    seccionesMenu.forEach(function (s) { vigilante.observe(s); });
  }

  if (sinMovimiento) return;

  /* 4. polvo dorado */
  const portada = document.querySelector('.portada');
  const lienzo = document.querySelector('.particulas');
  if (portada && lienzo && lienzo.getContext && !ahorro) {
    const ctx = lienzo.getContext('2d');
    const colores = ['233, 205, 133', '201, 161, 78', '241, 220, 160'];
    let puntos = [], ancho = 0, alto = 0, activo = true, idAnim = 0;

    function preparar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cantidad = Math.round(Math.min(60, ancho * alto / 18000));
      puntos = [];
      for (let i = 0; i < cantidad; i++) {
        puntos.push({
          x: Math.random() * ancho, y: Math.random() * alto,
          r: Math.random() * 1.3 + 0.4,
          vy: -(Math.random() * 0.16 + 0.04), vx: (Math.random() - 0.5) * 0.08,
          a: Math.random() * 0.5 + 0.2, f: Math.random() * Math.PI * 2,
          c: colores[i % colores.length]
        });
      }
    }

    function dibujar(t) {
      ctx.clearRect(0, 0, ancho, alto);
      for (const p of puntos) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -4) { p.y = alto + 4; p.x = Math.random() * ancho; }
        if (p.x < -4) p.x = ancho + 4; else if (p.x > ancho + 4) p.x = -4;
        const brillo = p.a * (0.6 + 0.4 * Math.sin(t / 900 + p.f));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.c + ',' + brillo.toFixed(3) + ')';
        ctx.fill();
      }
      if (activo) idAnim = requestAnimationFrame(dibujar);
    }

    function arrancar() { if (!idAnim) { activo = true; idAnim = requestAnimationFrame(dibujar); } }
    function parar() { activo = false; cancelAnimationFrame(idAnim); idAnim = 0; }

    preparar();
    arrancar();
    let espera;
    window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(preparar, 200); });
    // solo se anima mientras la portada se ve y la pestaña está abierta
    new IntersectionObserver(function (e) { e[0].isIntersecting ? arrancar() : parar(); }).observe(portada);
    document.addEventListener('visibilitychange', function () { document.hidden ? parar() : arrancar(); });
  }

  /* 5. adornos que se mueven un poco al bajar: data-desplaza = cuánto se desplazan por cada píxel de scroll */
  const adornos = document.querySelectorAll('[data-desplaza]');
  if (adornos.length) {
    let pendiente = false;
    function mover() {
      pendiente = false;
      const y = window.scrollY;
      adornos.forEach(function (el) {
        const v = parseFloat(el.getAttribute('data-desplaza')) || 0;
        el.style.translate = '0 ' + (-y * v).toFixed(1) + 'px';
      });
    }
    window.addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; requestAnimationFrame(mover); }
    }, { passive: true });
    mover();
  }
})();
