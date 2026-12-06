/* ENTORNO DE LUZ PARA LOS REFLEJOS DEL CROMO
   Una sala de estudio pequeña: el cielo claro arriba, el suelo oscuro abajo, y cuatro paneles de luz.
   Three.js lo convierte en un mapa de reflejos (PMREM) una sola vez, así que el coste por cuadro es mínimo. */

export function crearEntorno(THREE, renderer) {
  const escena = new THREE.Scene();

  // fondo con degradado: arriba claro, horizonte oscuro, abajo casi negro
  const esfera = new THREE.SphereGeometry(40, 32, 16);
  const posiciones = esfera.attributes.position;
  const colores = new Float32Array(posiciones.count * 3);
  for (let i = 0; i < posiciones.count; i++) {
    const y = posiciones.getY(i) / 40;
    const v = 0.03 + 0.22 * Math.pow(Math.max(0, y), 3);   // casi negro: el cromo se ve por sus bandas de luz, no por un fondo gris
    colores[i * 3] = v;
    colores[i * 3 + 1] = v;
    colores[i * 3 + 2] = v * 1.04;
  }
  esfera.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  escena.add(new THREE.Mesh(esfera, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

  const panel = (ancho, alto, color, fuerza, x, y, z) => {
    const malla = new THREE.Mesh(
      new THREE.PlaneGeometry(ancho, alto),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide })
    );
    malla.position.set(x, y, z);
    malla.lookAt(0, 0, 0);
    escena.add(malla);
  };
  panel(24, 2.2, 0xffffff, 4.0, 0, 20, 14);    // tira de luz de arriba: una banda nítida, no una mancha
  panel(16, 1.4, 0xfff4e6, 2.5, -10, -8, 22);  // segunda tira, abajo a la izquierda, para el reverso
  panel(10, 26, 0xfff0d8, 2.4, -26, 4, 10);    // lateral izquierdo, cálido
  panel(10, 26, 0xd8e8ff, 2.4, 26, -4, 10);    // lateral derecho, frío
  /* bandas de luz de frente, de distinta anchura e intensidad: la cara plana del cromo se vuelve un degradado */
  panel(3.0, 30, 0xffffff, 1.2, -12, 2, 34);
  panel(1.2, 30, 0xffffff, 2.8, -6, 2, 34);
  panel(4.0, 30, 0xffffff, 1.0, -1, 2, 34);
  panel(1.0, 30, 0xffffff, 2.6, 4, 2, 34);
  panel(5.0, 30, 0xffffff, 1.5, 9, 2, 34);
  panel(1.5, 30, 0xffffff, 1.8, 14, 2, 34);

  const generador = new THREE.PMREMGenerator(renderer);
  const textura = generador.fromScene(escena, 0.02).texture;
  generador.dispose();
  return textura;
}
