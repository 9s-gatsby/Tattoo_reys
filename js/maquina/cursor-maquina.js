/* CURSOR 3D: una máquina de tatuar de Three.js que sigue el ratón (versión 2).
   - La punta de la aguja está SIEMPRE en el punto exacto del ratón: el giro y el balanceo son alrededor de la punta.
   - El cuerpo se mueve con resortes amortiguados: se inclina hacia donde va el ratón y vuelve con un poco de inercia.
   - Al mantener pulsado el ratón, la aguja «bombea» dentro del tubo a unos 11 Hz; la punta no se mueve.
   - Solo en ordenador (ratón de precisión) y sin «reducir movimiento». Three.js y el modelo se cargan
     cuando se mueve el ratón por primera vez, así que no frenan la página. Sin WebGL, queda la flecha normal. */

const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TAM = 340;        // lado del lienzo en píxeles (CSS)
const BASE = -0.61;     // inclinación de reposo (unos 35°): la punta abajo a la izquierda, el cuerpo arriba a la derecha
const FRECUENCIA_CLIC = 11;   // golpes por segundo de la aguja al pulsar
const AMPLITUD_CLIC = 0.26;   // cuánto sube el cuerpo y cuánto sale la aguja (unidades)

const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

/* resorte amortiguado: el valor persigue al objetivo con un poco de inercia y sin temblar */
class Resorte {
  constructor(omega, zeta) {
    this.omega = omega;
    this.zeta = zeta;
    this.valor = 0;
    this.velocidad = 0;
  }
  paso(objetivo, dt) {
    let restante = Math.min(dt, 0.05);
    while (restante > 0) {
      const h = Math.min(restante, 1 / 120);     // subpasos pequeños: estable aunque el cuadro vaya lento
      const aceleracion = this.omega * this.omega * (objetivo - this.valor) - 2 * this.zeta * this.omega * this.velocidad;
      this.velocidad += aceleracion * h;
      this.valor += this.velocidad * h;
      restante -= h;
    }
    return this.valor;
  }
}

/* mientras carga Three.js se guarda la última posición del ratón, para que la máquina aparezca donde está el ratón */
let ultimoEvento = null;
function recordar(evento) {
  ultimoEvento = evento;
}

if (fino && !sinMovimiento) {
  document.addEventListener('pointermove', recordar, { passive: true });
  document.addEventListener('pointermove', arrancar, { once: true, passive: true });
}

async function arrancar() {
  try {
    const THREE = await import('../vendor/three/three.module.js');
    const { crearMaquina } = await import('./modelo-maquina.js?v=2');
    const { crearEntorno } = await import('./entorno.js?v=2');
    document.removeEventListener('pointermove', recordar);
    montar(THREE, crearMaquina, crearEntorno, ultimoEvento);
  } catch (error) {
    /* sin WebGL o sin carga: el cursor normal sigue funcionando */
  }
}

function montar(THREE, crearMaquina, crearEntorno, primerEvento) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'cursor-3d';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lienzo);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (error) {
    lienzo.remove();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(TAM, TAM, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* escena: reflejos del cromo, luz principal con sombra, contraluz y destello dorado */
  const escena = new THREE.Scene();
  escena.environment = crearEntorno(THREE, renderer);
  escena.add(new THREE.HemisphereLight(0xdfe8ff, 0x0b0907, 0.45));

  const luz = new THREE.DirectionalLight(0xfff1dc, 2.0);
  luz.position.set(6, 10, 14);
  luz.castShadow = true;
  luz.shadow.mapSize.set(512, 512);
  luz.shadow.camera.left = -9;
  luz.shadow.camera.right = 9;
  luz.shadow.camera.top = 9;
  luz.shadow.camera.bottom = -9;
  luz.shadow.camera.near = 1;
  luz.shadow.camera.far = 60;
  luz.shadow.bias = -0.0008;
  luz.shadow.normalBias = 0.02;
  escena.add(luz);

  const contraluz = new THREE.DirectionalLight(0x9fc6ff, 1.2);
  contraluz.position.set(-10, -4, -8);
  escena.add(contraluz);

  const destello = new THREE.PointLight(0xe9c46a, 60, 80, 2);
  destello.position.set(5, 3, 12);
  escena.add(destello);

  /* cámara: mira a la punta, así la punta cae exactamente en el centro del lienzo (en el ratón).
     A esta distancia, 1 unidad del modelo ≈ 13 píxeles. */
  const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  camara.position.set(0, 0, 52.5);
  camara.lookAt(0, 0, 0);

  /* jerarquía: pivote (gira alrededor de la punta) > oscilación (balanceo alrededor de la punta) > modelo (sube al clic) > aguja */
  const { modelo, aguja } = crearMaquina();
  const oscilacion = new THREE.Group();
  oscilacion.add(modelo);
  const pivote = new THREE.Group();
  pivote.add(oscilacion);
  pivote.rotation.z = BASE;
  escena.add(pivote);

  /* ya hay WebGL: se oculta el cursor normal */
  document.documentElement.classList.add('cursor-3d-activo');

  const resorteInclinacion = new Resorte(7.5, 0.42);   // se inclina hacia la dirección del ratón
  const resorteAdelante = new Resorte(6, 0.5);         // balanceo de delante hacia atrás
  const resorteGiro = new Resorte(6.5, 0.45);          // giro sobre su propio eje
  const resorteClic = new Resorte(12, 0.85);           // cuánto está activa la aguja (sube al pulsar, baja al soltar)

  let px = primerEvento.clientX, py = primerEvento.clientY;   // ratón: la punta va exactamente aquí
  let previoX = px, previoY = py;
  let vx = 0, vy = 0;                                          // velocidad del ratón, px/s, suavizada
  let ultimoMovimiento = performance.now();                    // para saber cuándo el ratón se queda quieto
  let presionado = false;
  let activo = false, pidiendo = false, ultimo = performance.now(), cuadro = 0;

  function bucle(t) {
    pidiendo = false;
    if (!activo) return;
    const dt = Math.min(0.05, (t - ultimo) / 1000);
    ultimo = t;
    const segundos = t / 1000;

    /* velocidad del ratón */
    if (dt > 0) {
      const sVx = (px - previoX) / dt, sVy = (py - previoY) / dt;
      const suavizar = 1 - Math.exp(-dt * 10);
      vx += (sVx - vx) * suavizar;
      vy += (sVy - vy) * suavizar;
    }
    previoX = px;
    previoY = py;

    /* resortes: el cuerpo se balancea según el ratón, con un poco de respiración en reposo */
    const respira = Math.sin(segundos * 2.2) * 0.035;
    const activa = resorteClic.paso(presionado ? 1 : 0, dt);
    const inclinacion = resorteInclinacion.paso(limitar(-vx * 0.00024, -0.32, 0.32) + respira * 0.5, dt);
    const adelante = resorteAdelante.paso(limitar(-vy * 0.00018, -0.22, 0.22) + activa * 0.07, dt);
    const giro = resorteGiro.paso(limitar(vx * 0.0001, -0.26, 0.26) + respira, dt);

    pivote.rotation.z = BASE + inclinacion;
    oscilacion.rotation.set(adelante, giro, 0);

    /* clic: la aguja bombea. El cuerpo sube y la aguja baja dentro de él: la punta queda fija en el ratón */
    const fase = (segundos * FRECUENCIA_CLIC) * Math.PI * 2;
    const bombeo = (0.5 - 0.5 * Math.cos(fase)) * activa;
    modelo.position.set(Math.sin(fase * 2) * 0.012 * activa, AMPLITUD_CLIC * bombeo, 0);
    aguja.position.set(0, -AMPLITUD_CLIC * bombeo, 0);
    destello.position.x = 5 + inclinacion * 30;

    /* el lienzo va exactamente en el ratón: la punta (origen) cae en su centro */
    lienzo.style.transform = 'translate3d(' + (px - TAM / 2) + 'px,' + (py - TAM / 2) + 'px,0)';

    /* si el ratón lleva más de un segundo sin moverse y no hay clic, dibuja uno de cada tres cuadros (la respiración sigue) */
    const quieto = !presionado && activa < 0.002 && t - ultimoMovimiento > 1000;
    cuadro++;
    if (!quieto || cuadro % 3 === 0) renderer.render(escena, camara);

    pidiendo = true;
    requestAnimationFrame(bucle);
  }

  function pedirCuadros() {
    if (!pidiendo) {
      pidiendo = true;
      ultimo = performance.now();
      requestAnimationFrame(bucle);
    }
  }

  activo = true;
  lienzo.classList.add('activo');
  pedirCuadros();

  document.addEventListener('pointermove', function (e) {
    px = e.clientX;
    py = e.clientY;
    ultimoMovimiento = performance.now();
    if (!activo) {
      activo = true;
      previoX = px;
      previoY = py;
      lienzo.classList.add('activo');
    }
    pedirCuadros();
  }, { passive: true });

  document.addEventListener('pointerdown', function () {
    presionado = true;
    pedirCuadros();
  }, { passive: true });

  const soltar = function () { presionado = false; };
  document.addEventListener('pointerup', soltar, { passive: true });
  document.addEventListener('pointercancel', soltar, { passive: true });

  // fuera de la ventana el cursor 3D desaparece y el bucle se detiene
  document.documentElement.addEventListener('mouseleave', function () {
    activo = false;
    presionado = false;
    lienzo.classList.remove('activo');
  });

  // dentro de un mapa (iframe) el ratón no llega a la página: la máquina se oculta
  document.querySelectorAll('iframe').forEach(function (f) {
    f.addEventListener('mouseenter', function () { lienzo.classList.remove('activo'); });
    f.addEventListener('mouseleave', function () { if (activo) lienzo.classList.add('activo'); });
  });
}
