# GUAYMALLEN

Juego idle/clicker de alfajores. HTML + JS + CSS puro, sin dependencias ni build. PWA publicada en GitHub Pages: https://assivadam.github.io/GUAYMALLEN/

## Estructura
- `index.html`: splash, header (stats y mute), alfajor y tienda (Alfajores, Productores, Mejoras).
- `game.js`: datos (`ALFAJORES_DATA`, `EDIFICIOS_DATA`, `MEJORAS_DATA`, `MEJORAS_INFINITAS`), `gameState`, audio, clics, tienda y guardado.
- `style.css`: estilos.
- `sw.js`: service worker, primero caché y después red.
- `images/negro|blanco|caviar/`: sprites por estado (envuelto1, envuelto2, completo, mordisco1..N).
- Audio en la raíz: `Inklock Tango.mp3` (música) y `CAVIAR_CAVIARPREMIUM.m4a` (efecto).

## Probar en local
`python -m http.server 8000` y abrir http://localhost:8000. El service worker sirve desde el caché: para ver los cambios, activar "Update on reload" en DevTools > Application.

## Convenciones
- **Al publicar cambios, subir la versión de `CACHE_NAME` en `sw.js`.** Si no, los usuarios siguen con la versión vieja.
- Todo archivo nuevo va en `urlsToCache`. Si uno de la lista no existe, el service worker no se instala.
- Usar rutas relativas: el sitio vive en `/GUAYMALLEN/`, no en la raíz del dominio.
- No romper partidas guardadas (`localStorage`, clave `guaymallenClicker`): no renombrar los `id` de alfajores, productores ni mejoras. Por eso `panaderia` se muestra como "Cafetería".
- Todo sonido nuevo respeta `isMuted` y se suma a `toggleMute()`.
- En `negro`, `envuelto1` y `envuelto2` apuntan a los archivos cruzados a propósito.
- Textos del juego en español rioplatense, con tildes y ñ.
- Commits en español. Trabajar en una rama y abrir PR; no pushear a `main` sin avisar.

## Rendimiento
- La tienda crea cada fila una vez y después actualiza solo lo que cambió. No rehacer el HTML en cada refresco: es lento y se come clics.
- Los efectos de clic y las migajas reutilizan un número fijo de elementos. Animar solo `transform` y `opacity`.
- No guardar en cada clic: se guarda cada 5 s, al comprar y al salir.

## Progresión infinita
- `MEJORAS_INFINITAS` no tiene nivel máximo; los niveles se guardan en `gameState.niveles`.
- El costo de la receta crece apenas más que el doble por nivel. Si se toca, simular partidas largas: con un factor mucho mayor a 2 el juego se traba, y con menos se dispara.
- Sumar alfajores siempre con `sumarAlfajores()`, que respeta el tope técnico de 1e300.

## Crunch
Poner el archivo en la raíz, asignar su nombre a `CRUNCH_SRC` en `game.js`, sumarlo a `urlsToCache` y subir la versión del caché.
