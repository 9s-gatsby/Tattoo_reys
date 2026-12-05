# Tattoo Reys: página web

Web de **Tattoo Reys**, el estudio de tatuajes, piercing y láser de Gerardo Reyes.
Carrer Iberia 8, Pubilla Cases (L'Hospitalet de Llobregat).

---

## Qué hay en cada carpeta

```
tattoo-reys/
│
├── index.html            ← LA PÁGINA: todos los textos, enlaces y el orden de las secciones
├── README.md             ← este archivo
├── LICENSE-taste-skill   ← licencia del kit de diseño (MIT): hay que dejarla junto al kit
│
├── css/                  ← ESTILOS (cómo se ve)
│   ├── marca.css         ← colores (negro y dorado) y tipo de letra de la marca
│   └── estilos.css       ← colocación de cada sección en ordenador, tablet y móvil
│
├── js/                   ← CÓDIGO
│   └── inicio.js         ← prepara la animación de entrada al abrir la página
│
├── img/                  ← FOTOS QUE USA LA WEB (ya recortadas y ligeras)
│   ├── logo/             ← el logo (96, 192 y 512 px) y el favicon (icono de la pestaña)
│   ├── portada/          ← el leopardo de arriba (versión ordenador y versión móvil)
│   ├── estudio/          ← la fachada y Gerardo tatuando
│   ├── tatuajes/         ← los tatuajes: dragón, rosas y las 8 del muro de trabajos
│   └── compartir.jpg     ← la imagen que sale al compartir el enlace en WhatsApp o redes
│
├── assets/               ← KIT DE DISEÑO (taste-skill): rejilla, botones, menú, animaciones.
│                           NO SE TOCA. La página lo necesita para funcionar.
│
└── fotos-originales/     ← MATERIAL DE PARTIDA (la web NO lo usa, es solo para guardar)
    ├── cliente/          ← lo que mandó el cliente: logos, banner de la puerta, collage,
    │                       captura de Instagram y la web de referencia
    └── maps/             ← fotos sacadas de la ficha de Google Maps
```

Las fotos que terminan en `-340` o `-720` son copias más pequeñas de la misma foto:
el móvil carga esas para ir más rápido. Si cambias una foto, cambia también su copia pequeña.

---

## Las secciones de la página (en `index.html`)

| Orden | Sección | Cómo buscarla en `index.html` | Qué tiene |
|---|---|---|---|
| 1 | Cabecera | `<header class="nav">` | logo, menú (Tatuajes, Piercing, Trabajos, Visita) y botón de WhatsApp |
| 2 | Portada | `id="top"` | foto del leopardo, "Estudio de tatuajes en L'Hospitalet" y botón |
| 3 | Visita y horario | `id="visit"` | dirección en grande, teléfono, "Cómo llegar", horario, nota de Google y fachada |
| 4 | Tatuajes, piercing y láser | `id="tatuajes"` | los estilos y servicios, foto del dragón y de las rosas |
| 5 | Trabajos | `id="trabajos"` | muro de 8 fotos que llevan al Instagram |
| 6 | Cierre y pie | `id="contact"` | "Pide cita para tu tatuaje", foto de Gerardo, enlaces y © |
| 7 | Barra del móvil | `<nav class="actionbar"` | botón fijo de WhatsApp abajo en el móvil |

---

## Cómo cambiar cada cosa

**Un texto**: ábrelo en `index.html` (con el Bloc de notas o VS Code), busca la frase
con Ctrl+F y cámbiala. No borres lo que va entre `< >`.

**El número de WhatsApp o el teléfono**: busca `34651169535` (sale 4 veces, en los
botones de WhatsApp) y `651169535` / `651 16 95 35` (el teléfono de la sección Visita).

**El horario**: sale en 3 sitios. Busca `9:00` y cambia los tres: la portada, la tabla de
horario de la sección Visita y el texto del cierre.

**La dirección**: busca `Iberia`. Sale en la dirección grande, en la tarjeta de visita,
en los enlaces de Google Maps y en la descripción de arriba del todo (`<meta name="description"`).

**Instagram**: busca `instagram.com/tattoo_reys`.

**Los colores**: en `css/marca.css`. Por ejemplo, el dorado es `#c9a24a` y el fondo negro `#0e0c0a`.

**Una foto**: lo más fácil es guardar la nueva con el **mismo nombre** en la misma carpeta de
`img/`, encima de la vieja (en `.webp` o con el mismo formato). Si tiene otra forma
(más alta o más ancha), puede salir recortada.

**Lo que no hay que tocar**: la carpeta `assets/`. Es el kit de diseño y se rompe la web si se cambia.

---

## Cómo verla en tu ordenador

Si abres `index.html` con doble clic se ve, pero sin animaciones y sin el menú
desplegable (el navegador bloquea ese código en archivos sueltos). Para verla entera, abre PowerShell en esta carpeta y escribe:

```
python -m http.server 8000
```

Luego entra en http://localhost:8000 en el navegador. Para pararlo: Ctrl+C.

## Cómo subirla a internet

Sube **todo menos `fotos-originales/`** a cualquier hosting (GitHub Pages, Netlify,
Hostinger...), con `index.html` en la raíz. No hace falta nada más: no tiene base de
datos ni programa que instalar.

---

## Pendiente

- **Dominio**: cuando haya dominio (p. ej. `tattooreys.com`), ponlo en `index.html`
  en la línea `<link rel="canonical"` (ahora está comentada) y en `og:image`
  como dirección completa: `https://tattooreys.com/img/compartir.jpg`.
- **Facebook y TikTok**: salen en el banner, pero faltan los enlaces.
- **Domingo**: Google Maps dice de 9:00 a 20:30; confirmar si es fijo.

---

## Créditos

- Diseño hecho con el kit de [taste-skill](https://github.com/Leonxlnx/taste-skill)
  (licencia MIT, ver `LICENSE-taste-skill`).
- Letra: Rethink Sans, de Google Fonts.
- Fotos: del propio estudio (Instagram y Google Maps de Tattoo Reys).
