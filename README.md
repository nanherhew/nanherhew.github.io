# Nanher Hew — The contained consciousness

Sitio estático para GitHub Pages. La puerta cyberpunk abre una galería SFW. Al cruzarla, el portfolio cambia a un ambiente vaporwave oscuro con tipografía pixel, ciudad nocturna, sol de neón y ventanas CRT. El acceso NSFW vive en un área aparte detrás de una declaración 18+ por sesión.

## Publicar

Cuando quieras publicarlo, copia el contenido de esta carpeta a la raíz del repositorio de GitHub Pages y conserva `arts/`. Este paquete no modifica el sitio en línea.

El sitio usa `favicon.svg` en la raíz. Conserva ese archivo junto con `index.html`, `style.css`, `vaporwave.css` y `script.js`.

## Archivos

- `index.html`: secuencia de entrada, galería SFW, puerta separada para obras adultas, módulo de voz, directorio, encargos, conexiones y preferencias de privacidad.
- `style.css` y `vaporwave.css`: exterior cyberpunk negro/rojo/cian y un rediseño interior de vaporwave oscuro con titulares pixel, retículas, scanlines, foto de ciudad nocturna y ventanas CRT. La paleta usa violeta, magenta, cian, verde, azul y naranja.
- `script.js`: entrada animada a petición, búsqueda SFW, visor, galería adulta con declaración revocable por sesión, privacidad, estimador, audio opcional, movimiento voluntario y voz sintetizada al pulsar.
- `legal.html`: privacidad, cookies, términos del sitio y términos de comisiones con campos pendientes visibles.
- `arts/`: ilustraciones y audio originales. Las vistas previas optimizadas están en `arts/thumbs/`; el visor conserva los archivos completos.
- Tres fotos de ambiente se muestran en “Night Feed”, con crédito visible a sus autores. Están publicadas bajo la licencia gratuita de Unsplash.
- Los titulares usan Press Start 2P y el texto monoespaciado usa VT323 desde Google Fonts.

## Antes de publicar

Completa todos los campos `[DATO PENDIENTE...]` en `legal.html`. Confirma moneda, configuración de alojamiento, contacto y domicilio para privacidad/ARCO, y las condiciones faltantes de comisiones. Revisa qué obras y atribuciones de clientes pueden mostrarse públicamente. La puerta adulta es una declaración de interfaz, no verifica la edad ni protege archivos servidos públicamente por GitHub Pages. El estimador no crea encargos ni acepta pagos.

## Privacidad y funcionamiento

- La declaración de acceso adulto se guarda en `sessionStorage` durante la sesión actual.
- Puede revisarse o revocarse desde el control al final de la página; la galería SFW permanece abierta.
- GitHub Pages es estático: una declaración de edad es un control de interfaz y no restringe los enlaces directos a imágenes.
- La elección esencial de privacidad se guarda en `localStorage`.
- Las preferencias opcionales pueden recordar el filtro del archivo y el nivel de audio; búsqueda y recorrido no se envían a un servidor.
- Analítica y Marketing figuran como categorías inactivas; el sitio no carga proveedores de esas categorías.
- El audio nunca inicia automáticamente. El movimiento del dispositivo solo se activa después de una acción expresa.
- La voz de introducción solo se reproduce tras pulsar Play; utiliza la síntesis de voz disponible en el navegador y puede detenerse desde el mismo control.
- Tocar el símbolo 文 cinco veces seguidas activa un eco visual y abre una obra aleatoria del archivo existente.
- Las interferencias son transiciones visuales breves asociadas a acciones del archivo; no simulan errores permanentes ni bloquean controles.
- La traza describe el área o registro abierto y el tiempo de esta visita en el navegador; no mide la actividad del artista ni envía datos.

## Archivo

Se conservaron los recursos reales del sitio. La galería SFW muestra seis registros. La bóveda adulta reúne cuatro obras y conserva los ejemplos de comisión allí para evitar duplicarlos en la parte pública. Los WIP se muestran donde corresponde su contenido. El mapa conecta registros solo por sus categorías existentes.
