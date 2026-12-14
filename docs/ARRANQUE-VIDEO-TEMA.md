# Arranque sin pantallas vacías, portada animada y tema

Revisión del 14 de diciembre de 2026. La descripción textual enviada por la autora sustituye los documentos y las cuatro capturas que el chat no permitió adjuntar. Se conservaron las seis URL HTML, los 29 productos, su orden en el carrito, los precios y los recursos originales, excepto la sustitución expresamente solicitada de una ilustración por una fotografía verificable.

## Causa reproducida y solución

Se abrió `lectura.html` por `file://` en Edge antes de preparar los HTML. El resultado fue **cero encabezados y cero productos**. El navegador registró un bloqueo CORS del módulo `src/pages/lectura.js`. Los marcadores `<!--header-->`, `<!--catalogo-inicial-->` y `<!--footer-->` solo se completaban mediante `transformIndexHtml` de Vite; por eso una apertura directa o Live Server mostraba el buscador y un catálogo vacío. No fue necesario atribuir este fallo a Supabase.

Ahora `scripts/prepare-static.js` genera el contenido de las regiones marcadas a partir de los mismos componentes y datos utilizados por la aplicación. Los HTML guardados contienen encabezado, catálogo, pie y contenido informativo reales. El contenido es visible incluso con JavaScript desactivado o bloqueado.

Para el acceso sin Vite se generan dos bundles clásicos en `public/runtime/`. Su cargador no usa importaciones ESM ni necesita procesar `import.meta.glob`; esto evita el bloqueo del módulo por `file://`. En Vite y en producción se conserva el módulo normal, con recursos optimizados y la configuración de entorno. Vite retira el cargador alternativo para impedir una inicialización doble. Las cuentas reales siguen requiriendo la configuración de Supabase y el acceso por HTTP.

También se corrigieron las rutas de la página 404 para la apertura directa, y una duplicación de `/IKIGAI_NO_KASHI/` en el póster móvil detectada durante las pruebas de Vite.

| Control | Acción esperada | Resultado comprobado |
|---|---|---|
| HTML fuente por `file://` | Encabezados y catálogos completos | Edge, 390 y 1440 px: correcto |
| HTTP sin Vite | Navegación, tema y carrito | 390 y 1440 px: correcto |
| JavaScript desactivado | Contenido disponible | Catálogos y enlaces de entrada visibles |
| Lectura | Recomendado, tres populares y cuatro fichas | Correcto; precios 30, 30, 40 y 30 Bs |
| Gorros | Siete fotografías y recorridos Información / Comprar | Correcto |
| Postres | Cuatro categorías, 18 productos y opciones internas | Correcto; se mantienen ilustraciones de categoría |
| Carrito compartido | Berserk + mochi fresa + Urban Dusty Rose | 3 unidades, 130 Bs, también entre archivos locales en Edge |
| Modificar Berserk | Total 170 y regreso a 130 Bs | Correcto |
| Modo oscuro | Persistir, adaptar contraste y cambiar luna por sol | Correcto al navegar y recargar |
| Menú de entrada | Siete destinos reales, foco contenido y Escape | Correcto |
| Video | Reproducción, pausa, reanudación y bucle | Correcto en Edge móvil emulado y escritorio |
| Movimiento reducido | Evitar descarga del MP4 | Correcto; imagen WebP y navegación disponibles |
| Ahorro de datos | Evitar descarga automática del MP4 | Correcto mediante emulación de `saveData` |
| MP4 bloqueado | Mantener portada utilizable | Correcto; imagen y tres accesos visibles |
| URL anidada inválida | HTTP 404 y regreso al inicio | Correcto en las pruebas de servidor |

## Portada y video real

La composición mantiene el logo original y los botones como HTML independiente. En escritorio el logo mide 300 px de ancho, empieza aproximadamente a 170 px del borde superior en pantallas altas, el lema tiene 30 px de separación y los accesos miden 412×67 px, con 25 px entre ellos. En móvil se conservan las dimensiones adaptables anteriores. Menú y tema se ubican en las esquinas superiores. Las ventanas bajas reducen primero espaciados y tamaño del bloque de marca.

Se creó una escena original de anime mediante Canva: una calle japonesa nocturna ficticia con faroles, lluvia, pétalos, reflejos y vapor, sin personajes reconocibles. [Activo original en Canva](https://www.canva.com/V/VAHdvsZTH3M). La dirección de producción está en [VIDEO-PRODUCCION.json](VIDEO-PRODUCCION.json); no contiene enlaces de descarga firmados ni credenciales.

El resultado se descargó, se retiró la pista de audio y se recodificó con ffmpeg. Un fundido temporal de 0,5 s enlaza final e inicio. Los archivos finales son H.264, YUV420p, aproximadamente 5,96 s a 24 fps y tienen el índice MP4 al inicio para facilitar la reproducción:

| Archivo | Resolución | Peso |
|---|---|---:|
| `public/inicio/videos/tokio-mobile.mp4` | 768×432 | 226.812 bytes |
| `public/inicio/videos/tokio-desktop.mp4` | 1280×720 | 842.772 bytes |
| `public/inicio/img/tokio-512.webp` | Póster móvil | 22.776 bytes |
| `public/inicio/img/tokio-1280.webp` | Póster escritorio | 87.030 bytes |

El video usa `autoplay`, `muted`, `loop`, `playsinline` y `object-fit:cover`. Su fuente se asigna después de la carga inicial; el logo y los enlaces no esperan al video. El control de pausa guarda la preferencia, y la reproducción se pausa cuando la pestaña queda oculta. Con movimiento reducido, ahorro de datos o conexión 2G se muestra la imagen; la reproducción solo se activa si la persona la solicita. Un fallo de descarga no elimina la portada.

La prueba corta de Edge registró cero cuadros perdidos en móvil y escritorio; esto describe el equipo y la ejecución medidos, no garantiza la misma tasa en cualquier dispositivo. Las pruebas automatizadas verifican avance del tiempo de reproducción, selección del archivo según el ancho, pausa persistente y retorno al inicio del bucle.

## Fotografías y tipografías

La auditoría de los productos encontró **29 imágenes distintas por SHA-256**: cuatro portadas, siete fotografías de gorras, 17 fotografías de postres y una ilustración identificada. Se preservaron las imágenes recuperadas del proyecto y se incorporó una fotografía real de Hanami Dango. Las cuatro vistas de bebidas ahora muestran fotografías de referencia con atribución, sin inventar productos ni precios. [Inventario individual](pruebas/recursos-auditados.json) y [fuentes y licencias](../img/postres/FOTOGRAFIAS.md).

Sigue faltando una fotografía verificable del **taiyaki relleno de matcha**. La ficha indica «Imagen ilustrativa»; no se utilizó una foto de helado para representar un relleno diferente. Las ilustraciones originales de los círculos de categorías permanecen intactas.

Se configuró **Satoshi** mediante los WOFF2 oficiales distribuidos por Fontshare, con alternativa local y del sistema si falla la red. No se redistribuyen esos archivos en el repositorio: las condiciones actuales permiten el uso web pero restringen la distribución del software tipográfico por otros repositorios. [Distribución oficial](https://www.fontshare.com/fonts/satoshi) y [licencias](https://www.fontshare.com/licenses). No se modificaron ni convirtieron esos archivos.

Continúan pendientes los archivos autorizados de **EDO, Amanojaku y MUSASHI**. Las alternativas siguen siendo configurables mediante las variables de `src/styles/global.css`; no se presenta Nanum o Darumadrop como equivalentes exactos de esas fuentes.

## Organización y VS Code

Cada apartado dispone de carpeta propia:

```text
src/pages/
  inicio/      inicio.js, inicio.css
  lecturas/    lecturas.js, lecturas.css, datos.js
  postres/     postres.js, postres.css, datos.js
  gorras/      gorras.js, gorras.css, datos.js
src/components/    componentes compartidos
src/services/      cuentas, tema y video
src/data/          fuente única de los productos y créditos
src/utils/         carrito y contexto
public/inicio/     videos e imágenes de portada
public/runtime/    bundles alternativos generados
```

Los HTML y las entradas antiguas se mantienen para no romper enlaces. Los archivos `datos.js` reexportan los datos originales; no crean catálogos duplicados.

1. Abrir la carpeta completa del proyecto en VS Code.
2. Ejecutar `npm ci` (`npm.cmd ci` si PowerShell bloquea el comando).
3. Presionar F5 y elegir **IKIGAI: abrir web (Edge)** o **Chrome**. Alternativamente: **Terminal → Ejecutar tarea → IKIGAI: iniciar Vite**.
4. Abrir `http://127.0.0.1:5173/IKIGAI_NO_KASHI/`.

También funciona `npm start`. Los JSON de la tarea y del depurador se validaron y su comando Vite se ejecutó realmente; no se automatizó el gesto de presionar F5 dentro de la interfaz de VS Code.

Para abrir los HTML sin Vite después de cambiar componentes o datos, ejecutar `npm run prepare:static`. El comando se ejecuta automáticamente antes de desarrollo y compilación. Los archivos generados ya se incluyen en el repositorio. La persistencia `file://` se comprobó en Edge; para el comportamiento portable entre navegadores se recomienda HTTP.

## Pruebas y límites

Se ejecutaron instalación limpia, pruebas unitarias, compilación de los seis HTML, suite estática, suite de navegador y suite de producción. La matriz completa incluye 320, 360, 375, 390, 393, 412, 430, 768, 820, 1024, 1280, 1366, 1440 y 1920 px. Se repiten los recorridos ampliados y las capturas audiovisuales en 390 y 1440 px. Son viewports emulados en navegador; no se probaron físicamente todos los modelos de teléfono.

Supabase no está configurado y no se certifican cuentas, historial remoto ni pedidos de servidor. Las compras siguen siendo de prueba, sin cobros reales. Se conserva la integración existente; no se modificó ninguna base de datos.

Las animaciones de entrada, menú, tarjetas y confirmación usan transformaciones y opacidad; el contenido comienza visible. Se respeta `prefers-reduced-motion`. La navegación principal sigue utilizando enlaces reales.

## Rendimiento medido

Lighthouse se ejecutó con Edge sobre la compilación local de producción, en los modos móvil y escritorio. Son mediciones de laboratorio; no se presentan como mediciones de usuarios reales o de todas las redes. En las ocho mediciones, accesibilidad, buenas prácticas y SEO obtuvieron **100**.

| Página | Rendimiento móvil | LCP móvil | CLS móvil | Rendimiento PC | LCP PC | CLS PC |
|---|---:|---:|---:|---:|---:|---:|
| Inicio con video | 100 | 1,4 s | 0,003 | 100 | 0,4 s | 0 |
| Lectura | 99 | 2,2 s | 0 | 100 | 0,5 s | 0,019 |
| Postres | 100 | 1,8 s | 0 | 100 | 0,4 s | 0 |
| Gorros | 98 | 2,2 s | 0 | 100 | 0,5 s | 0 |

Lectura dio inicialmente 94 y un LCP de 3,0 s. Se añadieron variantes AVIF con respaldo WebP sin sustituir los PNG originales. Tras corregir y verificar también la posición de las imágenes, la medición final dio 99 y 2,2 s. La prueba de navegador ahora comprueba que la portada recomendada permanece a la derecha del texto y que los populares no incorporan filas vacías.

Resumen de cada medición: [Inicio](pruebas/rendimiento-final/index.json), [Lectura](pruebas/rendimiento-final/lectura.json), [Postres](pruebas/rendimiento-final/postres.json), [Gorros](pruebas/rendimiento-final/gorros.json). Los informes completos HTML y JSON se generan en `test-results/rendimiento-final/`. Una puntuación automática de accesibilidad no equivale a una certificación completa de WCAG.

## Archivos creados y modificados

- **HTML existentes modificados:** `index.html`, `lectura.html`, `postres.html`, `gorros.html`, `sobre-nosotros.html` y `404.html`.
- **Arranque y compilación:** `vite.config.js`, `package.json`, `package-lock.json`, nuevos `scripts/prepare-static.js`, `scripts/serve-static.js`, `scripts/test-static.js` y los tres archivos generados de `public/runtime/`.
- **VS Code:** nuevos `.vscode/tasks.json` y `.vscode/launch.json`; no se alteró la configuración global de otros proyectos.
- **Secciones:** carpetas nuevas `src/pages/inicio/`, `lecturas/`, `postres/` y `gorras/`; las entradas planas y los CSS de `src/styles/` se conservan como compatibilidad. Los `datos.js` usan la fuente compartida.
- **Interacción y estilo:** `app.js`, nuevos `src/components/dialog.js`, `src/services/theme.js`, `src/services/entrance-video.js`, `src/styles/theme.css`, `src/styles/satoshi.css` y cambios en `src/styles/global.css`.
- **Imágenes y datos:** `src/components/catalog.js`, `src/components/extras.js`, `src/data/extras.js`, nuevo `src/data/photo-credits.js`, cinco WebP de fotografías, 12 variantes AVIF y `scripts/optimize-images.js`. No se modificaron los precios ni los índices de los productos.
- **Video:** nuevos MP4, pósteres y metadatos en `public/inicio/`, `scripts/render-video.js` y `docs/VIDEO-PRODUCCION.json`.
- **Pruebas:** cambios en `tests/browser.js` y `tests/ux-flows.js`; nuevos `tests/static-browser.js`, `tests/media-browser.js` y `scripts/audit-assets.js`. El workflow `.github/workflows/pages.yml` comprueba además el acceso sin Vite antes de desplegar.
- **Documentación y evidencias:** `README.md`, este informe, `img/postres/FOTOGRAFIAS.md`, el inventario de recursos y las capturas/resultados enlazados.

## Capturas y evidencias

Antes del arreglo: [Lectura vacía al abrir el archivo](capturas/arranque-video/antes-lectura-sin-vite.png).

| Vista final | Móvil 390 px | Escritorio 1440 px |
|---|---|---|
| Archivo de Lectura abierto sin Vite | [Ver](capturas/arranque-video/lectura-archivo-directo-390.png) | [Ver](capturas/arranque-video/lectura-archivo-directo-1440.png) |
| Portada con video reproduciéndose | [Ver](capturas/arranque-video/inicio-video-390.png) | [Ver](capturas/arranque-video/inicio-video-1440.png) |
| Menú lateral de la portada | [Ver](capturas/arranque-video/menu-portada-390.png) | [Ver](capturas/arranque-video/menu-portada-1440.png) |
| Lectura, modo claro | [Ver](capturas/arranque-video/lectura-390.png) | [Ver](capturas/arranque-video/lectura-1440.png) |
| Lectura, modo oscuro | [Ver](capturas/arranque-video/lectura-oscuro-390.png) | [Ver](capturas/arranque-video/lectura-oscuro-1440.png) |
| Postres, modo claro | [Ver](capturas/arranque-video/postres-390.png) | [Ver](capturas/arranque-video/postres-1440.png) |
| Postres, modo oscuro | [Ver](capturas/arranque-video/postres-oscuro-390.png) | [Ver](capturas/arranque-video/postres-oscuro-1440.png) |
| Gorros, modo claro | [Ver](capturas/arranque-video/gorros-390.png) | [Ver](capturas/arranque-video/gorros-1440.png) |
| Gorros, modo oscuro | [Ver](capturas/arranque-video/gorros-oscuro-390.png) | [Ver](capturas/arranque-video/gorros-oscuro-1440.png) |
| Sobre nosotros | [Ver](capturas/arranque-video/sobre-nosotros-390.png) | [Ver](capturas/arranque-video/sobre-nosotros-1440.png) |
| Sobre nosotros, modo oscuro | [Ver](capturas/arranque-video/sobre-nosotros-oscuro-390.png) | [Ver](capturas/arranque-video/sobre-nosotros-oscuro-1440.png) |
| Carrito | [Ver](capturas/arranque-video/carrito-390.png) | [Ver](capturas/arranque-video/carrito-1440.png) |
| Confirmación de prueba | [Ver](capturas/arranque-video/confirmacion-390.png) | [Ver](capturas/arranque-video/confirmacion-1440.png) |
| Error 404 | [Ver](capturas/arranque-video/404-390.png) | [Ver](capturas/arranque-video/404-1440.png) |

Resultados conservados: [sin Vite](pruebas/arranque-sin-vite.json), [producción](pruebas/arranque-produccion.json), [video móvil](pruebas/video-movil.json) y [video PC](pruebas/video-escritorio.json). La prueba de ahorro de datos emula la API `saveData`; no equivale a probar el ahorro de batería de cada sistema operativo.
