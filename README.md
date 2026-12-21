# Nanher Hew — Mental Archive

Sitio estático de portafolio con entrada cyberpunk, archivo mental de estética vaporwave espacial, parallax, monitor y galería. La entrada replica el panel negro y rojo del concepto: “PRESS ANY KEY”, cinco segundos de carga con una frase de control mental distinta y autorización para entrar al portafolio. Dos efectos CC0 locales acompañan el inicio y la autorización. La galería adulta requiere una declaración 18+ por sesión.

## Publicación

El rediseño vive en la rama design/vaporwave-archive. Para publicarlo, integra la rama con la fuente que use GitHub Pages.

Conserva index.html, archive.css, script.js, legal.html, favicon.png y las carpetas arts/ y arts/thumbs/.

## Archivos principales

- index.html: entrada, navegación, monitor, galerías, comisiones, contactos e información.
- archive.css: tipografías, degradados alternados, animaciones de neón y adaptación móvil.
- script.js: entrada de cinco segundos, scroll horizontal opcional, parallax con el puntero, notas de identidad que se pueden cambiar, filtros, visor, música y carga automática de ilustraciones.
- arts/sfx/: tono de terminal y activación de portal CC0 usados por la entrada.
- arts/ambient.mp3: música ambiental que ya estaba en el portafolio; se inicia solo al pulsar el control.
- favicon.png: icono de kanji sobre fondo rojo que ya estaba en el repositorio.
- legal.html: privacidad, almacenamiento y condiciones.

## Añadir ilustraciones

Pon imágenes jpg, jpeg, png, webp, gif o avif dentro de arts/. La galería consulta la carpeta y las incluye sin editar la lista de obras. Si hay varias versiones con el mismo nombre base, como 01.jpg y 01 (8).jpg, usa la de mayor tamaño. Las miniaturas opcionales van en arts/thumbs/ con el mismo nombre base.

Las imágenes nuevas se muestran en la galería pública por defecto. Para una obra adulta, inicia el nombre con adult- o nsfw-, por ejemplo nsfw-night-study.jpg. La puerta 18+ controla la interfaz; el alojamiento estático no protege las direcciones directas de archivos públicos.

El personaje del hero sigue usando arts/hero.PNG. Los archivos hero y age-banner no se cargan como piezas de galería.

## Créditos de audio

Los efectos “terminal_01.ogg” y “teleport_01.ogg” proceden de la colección [50 CC0 Sci-Fi SFX](https://github.com/rowink/CC0-Sounds-Web/tree/main/public/sounds/50-cc0-sci-fi-sfx), publicada bajo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Se sirven desde este repositorio.

## Cabecera panorámica

La franja de ciudad usa una ilustración pixel art de ansimuz, publicada como CC0 en el paquete Synth Cities y acreditada en la página. La artista indica que no se usó IA generativa. Fuente: https://ansimuz.itch.io/cyberpunk-street-environment/devlog/784831/city-skyline

## Datos

No hay formularios, pagos, analítica ni píxeles publicitarios. El recordatorio de frase y la declaración 18+ se guardan en sessionStorage; la entrada se repite en cada carga. La página legal identifica al artista con su nombre público y explica que omitir un domicilio puede dejar el aviso incompleto según requisitos mexicanos.
