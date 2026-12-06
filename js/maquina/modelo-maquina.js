/* MODELO 3D DE LA MÁQUINA DE TATUAR (versión 2)
   Todo se construye con geometrías de Three.js: cilindros, toros, cajas, esferas, una hélice para el hilo
   de la bobina, un marco extruido con bisel y tubos a lo largo de curvas. No hay imágenes ni modelos externos.
   Medidas: 1 unidad ≈ 1 cm. La punta de la aguja está en (0, 0, 0) y el cuerpo sube por el eje +Y.
   La aguja es un grupo hijo del cuerpo: el movimiento de clic lo controla cursor-maquina.js sin mover la punta. */
import * as THREE from '../vendor/three/three.module.js';

/* hélice: el hilo de cobre que da vueltas alrededor de la bobina */
class Helice extends THREE.Curve {
  constructor(radio, paso, vueltas) {
    super();
    this.radio = radio;
    this.paso = paso;
    this.vueltas = vueltas;
  }
  getPoint(t, destino = new THREE.Vector3()) {
    const angulo = t * this.vueltas * Math.PI * 2;
    return destino.set(Math.cos(angulo) * this.radio, t * this.paso * this.vueltas, Math.sin(angulo) * this.radio);
  }
}

/* materiales físicos: cromo pulido con barniz, aluminio cepillado, laca negra, goma, cobre y oro */
function crearMateriales() {
  return {
    cromo: new THREE.MeshPhysicalMaterial({ color: 0xf0f2f5, metalness: 1, roughness: 0.08, clearcoat: 0.4, clearcoatRoughness: 0.04 }),
    plata: new THREE.MeshPhysicalMaterial({ color: 0xc9d0d9, metalness: 1, roughness: 0.34, anisotropy: 0.6 }),
    negro: new THREE.MeshPhysicalMaterial({ color: 0x0a0a0d, metalness: 0.2, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
    goma: new THREE.MeshStandardMaterial({ color: 0x151519, metalness: 0, roughness: 0.7 }),
    cobre: new THREE.MeshPhysicalMaterial({ color: 0xd08a4c, metalness: 1, roughness: 0.24, clearcoat: 0.25, clearcoatRoughness: 0.1 }),
    oro: new THREE.MeshPhysicalMaterial({ color: 0xefcf7a, metalness: 1, roughness: 0.14, clearcoat: 0.3, clearcoatRoughness: 0.05 }),
    cable: new THREE.MeshStandardMaterial({ color: 0x0f0f12, metalness: 0, roughness: 0.5 }),
  };
}

/* añade una pieza al padre con sombra (proyecta y recibe) */
function pieza(padre, geometria, material, posicion = [0, 0, 0], giro = [0, 0, 0]) {
  const malla = new THREE.Mesh(geometria, material);
  malla.position.set(posicion[0], posicion[1], posicion[2]);
  malla.rotation.set(giro[0], giro[1], giro[2]);
  malla.castShadow = true;
  malla.receiveShadow = true;
  padre.add(malla);
  return malla;
}

export function crearMaquina() {
  const M = crearMateriales();

  const modelo = new THREE.Group();   // el cuerpo entero: sube y baja al hacer clic
  const aguja = new THREE.Group();    // aguja, barra y muelle: se mueven dentro del tubo
  modelo.add(aguja);

  /* --- aguja: el cono de la punta queda en el origen --- */
  pieza(aguja, new THREE.CylinderGeometry(0.022, 0.022, 2.4, 16), M.plata, [0, 1.0, 0]);
  pieza(aguja, new THREE.ConeGeometry(0.03, 0.22, 16), M.plata, [0, 0.11, 0], [0, 0, Math.PI]);

  /* --- tubo, tuerca frontal y anillos --- */
  pieza(modelo, new THREE.CylinderGeometry(0.2, 0.2, 2.0, 40), M.cromo, [0, 1.1, 0]);
  pieza(modelo, new THREE.TorusGeometry(0.205, 0.02, 8, 40), M.plata, [0, 1.7, 0], [Math.PI / 2, 0, 0]);
  pieza(modelo, new THREE.TorusGeometry(0.24, 0.04, 10, 40), M.plata, [0, 0.9, 0], [Math.PI / 2, 0, 0]);
  pieza(modelo, new THREE.CylinderGeometry(0.31, 0.31, 0.03, 32), M.plata, [0, 0.42, 0]);     // arandela de seguridad
  pieza(modelo, new THREE.CylinderGeometry(0.27, 0.3, 0.36, 6), M.cromo, [0, 0.58, 0]);       // tuerca hexagonal
  pieza(modelo, new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), M.plata, [0.22, 1.6, 0], [0, 0, Math.PI / 2]); // tornillo de presión
  pieza(modelo, new THREE.TorusGeometry(0.22, 0.05, 10, 32), M.oro, [0, 2.12, 0], [Math.PI / 2, 0, 0]);

  /* --- marco en forma de C con ventana (extruido, con bisel) --- */
  const forma = new THREE.Shape();
  const ancho = 1.6, base = 2.35, techo = 5.1, radio = 0.35;
  forma.moveTo(-ancho + radio, base);
  forma.lineTo(ancho - radio, base);
  forma.quadraticCurveTo(ancho, base, ancho, base + radio);
  forma.lineTo(ancho, techo - radio);
  forma.quadraticCurveTo(ancho, techo, ancho - radio, techo);
  forma.lineTo(-ancho + radio, techo);
  forma.quadraticCurveTo(-ancho, techo, -ancho, techo - radio);
  forma.lineTo(-ancho, base + radio);
  forma.quadraticCurveTo(-ancho, base, -ancho + radio, base);
  const ventana = new THREE.Path();
  ventana.moveTo(-1.0, 2.7);
  ventana.lineTo(1.0, 2.7);
  ventana.lineTo(1.0, 4.75);
  ventana.lineTo(-1.0, 4.75);
  ventana.lineTo(-1.0, 2.7);
  forma.holes.push(ventana);
  const geoMarco = new THREE.ExtrudeGeometry(forma, {
    depth: 0.22, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 5, curveSegments: 14,
  });
  geoMarco.translate(0, 0, -0.11);
  pieza(modelo, geoMarco, M.plata);   // aluminio cepillado: el marco no es un espejo, tiene un degradado suave

  /* tornillos de la cara delantera del marco, con ranura */
  for (const [x, y] of [[-1.28, 2.78], [1.28, 2.78], [-1.28, 4.68], [1.28, 4.68]]) {
    pieza(modelo, new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16), M.cromo, [x, y, 0.2], [Math.PI / 2, 0, 0]);
    pieza(modelo, new THREE.BoxGeometry(0.11, 0.022, 0.02), M.negro, [x, y, 0.235]);
  }
  /* remaches de la cara de atrás */
  for (const [x, y] of [[-1.3, 3.7], [1.3, 3.7]]) {
    pieza(modelo, new THREE.SphereGeometry(0.06, 12, 10), M.plata, [x, y, -0.2]);
  }

  /* --- bobinas: núcleo laminado, hilo de cobre, tapas negras, aros y postes --- */
  for (const x of [-0.52, 0.52]) {
    pieza(modelo, new THREE.CylinderGeometry(0.15, 0.15, 2.5, 24), M.plata, [x, 3.9, 0]);
    for (const y of [2.95, 3.35, 3.9, 4.45, 4.85]) {
      pieza(modelo, new THREE.CylinderGeometry(0.163, 0.163, 0.02, 24), M.negro, [x, y, 0]);   // láminas del núcleo
    }
    for (const y of [3.02, 4.78]) {
      pieza(modelo, new THREE.CylinderGeometry(0.46, 0.46, 0.12, 36), M.negro, [x, y, 0]);     // tapa de la bobina
      pieza(modelo, new THREE.TorusGeometry(0.46, 0.022, 8, 36), M.cromo, [x, y + (y < 4 ? 0.06 : -0.06), 0], [Math.PI / 2, 0, 0]);
    }
    pieza(modelo, new THREE.TubeGeometry(new Helice(0.4, 0.16, 12), 260, 0.05, 10), M.cobre, [x, 3.1, 0]);
    pieza(modelo, new THREE.CylinderGeometry(0.08, 0.08, 0.7, 20), M.cromo, [x, 5.55, 0]);      // poste
    pieza(modelo, new THREE.TorusGeometry(0.1, 0.02, 8, 20), M.cromo, [x, 5.22, 0], [Math.PI / 2, 0, 0]); // arandela
    pieza(modelo, new THREE.CylinderGeometry(0.16, 0.16, 0.14, 6), M.cromo, [x, 5.3, 0]);       // tuerca del poste
    pieza(modelo, new THREE.SphereGeometry(0.12, 20, 14), M.oro, [x, 5.92, 0]);                  // capuchón dorado
  }

  /* --- barra del brazo, soporte y muelle (van con la aguja) --- */
  pieza(aguja, new THREE.BoxGeometry(0.1, 2.3, 0.12), M.cromo, [0, 3.35, 0.5]);
  pieza(aguja, new THREE.BoxGeometry(0.22, 0.14, 0.2), M.negro, [0, 2.2, 0.45]);
  pieza(aguja, new THREE.CylinderGeometry(0.07, 0.07, 0.1, 12), M.plata, [0, 2.55, 0.62], [Math.PI / 2, 0, 0]);
  const muelle = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 4.5, 0.5), new THREE.Vector3(0.1, 3.8, 0.6),
    new THREE.Vector3(-0.1, 3.1, 0.6), new THREE.Vector3(0, 2.6, 0.5),
  ]);
  pieza(aguja, new THREE.TubeGeometry(muelle, 48, 0.035, 10), M.plata);

  /* --- empuñadura de goma con anillos, tornillo de sujeción y tapa --- */
  pieza(modelo, new THREE.CylinderGeometry(0.58, 0.62, 4.8, 48), M.goma, [0, 7.5, 0]);
  for (const y of [6.2, 7.5, 8.8]) {
    pieza(modelo, new THREE.TorusGeometry(0.6, 0.035, 10, 48), M.negro, [0, y, 0], [Math.PI / 2, 0, 0]);
  }
  pieza(modelo, new THREE.TorusGeometry(0.6, 0.04, 10, 48), M.oro, [0, 5.15, 0], [Math.PI / 2, 0, 0]);
  pieza(modelo, new THREE.CylinderGeometry(0.14, 0.14, 0.22, 16), M.negro, [0.66, 8.2, 0], [0, 0, Math.PI / 2]);
  pieza(modelo, new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), M.cromo, [0.82, 8.2, 0], [0, 0, Math.PI / 2]);
  pieza(modelo, new THREE.CylinderGeometry(0.66, 0.66, 0.2, 48), M.cromo, [0, 9.95, 0]);
  pieza(modelo, new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16), M.plata, [0, 10.07, 0]);

  /* --- conector y cable --- */
  pieza(modelo, new THREE.CylinderGeometry(0.22, 0.22, 0.5, 24), M.cromo, [0, 10.4, 0]);
  pieza(modelo, new THREE.CylinderGeometry(0.12, 0.2, 0.5, 20), M.negro, [0, 10.8, 0]);
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 11.05, 0), new THREE.Vector3(0.25, 12.2, 0.35),
    new THREE.Vector3(1.6, 13.2, 1.0), new THREE.Vector3(3.6, 13.0, 1.1), new THREE.Vector3(4.6, 11.7, 0.5),
  ]);
  pieza(modelo, new THREE.TubeGeometry(cable, 110, 0.075, 12), M.cable);

  return { modelo, aguja };
}
