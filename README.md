# Nanher Hew — Mental Archive

Sitio estático de portafolio con una entrada animada al archivo mental. El interior combina ciudad nocturna, tipografía pixel y display, señales CRT de página y una paleta neón variada. La galería adulta queda detrás de una declaración 18+ por sesión.

## Publicación

El rediseño está preparado en la rama \`design/vaporwave-archive\`. Para publicar los cambios, integra esa rama con la fuente que use GitHub Pages.

Conserva los archivos de la raíz, \`archive.css\`, \`assets/night-header.svg\`, \`favicon.svg\` y las carpetas \`arts/\` y \`arts/thumbs/\`.

## Archivos principales

- \`index.html\`: entrada, navegación superior, monitor, galerías, comisiones, contactos e información.
- \`archive.css\`: lenguaje visual, tipografía, animaciones de interfaz y adaptación móvil.
- \`script.js\`: entrada, filtros, visor, audio sintetizado y carga automática de ilustraciones.
- \`assets/night-header.svg\`: cabecera panorámica original en pixel art.
- \`favicon.svg\`: icono neón del archivo.
- \`legal.html\`: privacidad, almacenamiento y condiciones.

## Añadir ilustraciones

Pon imágenes \`jpg\`, \`jpeg\`, \`png\`, \`webp\`, \`gif\` o \`avif\` dentro de \`arts/\`. La galería consulta la carpeta del repositorio y las incluye automáticamente; no hace falta editar la lista de obras. Si existen varias versiones como \`01.jpg\` y \`01 (8).jpg\`, agrupa esos nombres y elige la que tenga mayor tamaño. La carpeta \`arts/thumbs/\` puede contener miniaturas con el mismo nombre base; si falta una miniatura, la página carga la imagen original.

Las imágenes nuevas se muestran en la galería pública por defecto. Para colocar una obra adulta en la galería cerrada, empieza su nombre con \`adult-\` o \`nsfw-\`, por ejemplo \`nsfw-night-study.jpg\`. La puerta de edad solo controla la interfaz; el alojamiento estático no protege las direcciones directas de archivos públicos.

Los archivos \`hero.*\` y \`age-banner.*\` no se incluyen como obras. El personaje del hero sigue usando \`arts/hero.PNG\`.

## Audio y datos

El sonido ambiental se genera con Web Audio en el navegador y empieza solo al activar el control. No se añadió una pista externa. No se usan formularios, pagos, analítica ni píxeles publicitarios. La entrada al sitio y la declaración 18+ se guardan en \`sessionStorage\`.

La página legal identifica al artista por su nombre público y no publica domicilio personal. El propio aviso explica que esa omisión puede dejarlo incompleto conforme a los requisitos legales mexicanos; no se presenta como garantía de cumplimiento.
