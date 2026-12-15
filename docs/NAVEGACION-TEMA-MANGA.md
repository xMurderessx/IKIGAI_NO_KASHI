# Portada manga, encabezado común y preferencias globales

Esta revisión sustituye las indicaciones anteriores sobre el menú de portada, el video de Tokio y la fila horizontal de categorías en Lectura. Se conservaron las seis páginas, los 29 productos, sus precios, fotografías, índices y carrito compartido. Al comenzar, `main`, `origin/main` y la publicación correspondían a `c57f084bc4891da8e81ee044f3ad4b25e3dece66`; no había cambios locales pendientes. La identidad autenticada del repositorio es xMurderessx. No se modificó la configuración global de otros proyectos.

## Cambios

- Portada: sin Play, controles multimedia nativos ni hamburguesa. Los tres enlaces, el logo y el lema siguen siendo HTML independiente. El botón de tema es el único control flotante.
- Video: dos animaciones originales de páginas y viñetas manga, papel curvado y perspectiva, fondos oscuros, tinta y detalles burdeos. Se sustituyó la escena anterior de Tokio y se retiraron sus cuatro archivos multimedia del despliegue, conservando su historial.
- Encabezado compartido: perfil y carrito a la izquierda, logo centrado, tema y hamburguesa a la derecha; altura de 100 px y posición sticky. Los catálogos usan exactamente el mismo componente y orden de teclado. Sobre nosotros conserva perfil, carrito, logo y tema, sin hamburguesa.
- Lectura: se retiró la fila Postres / Mangas / Gorros y sus estilos redundantes. Se mantienen búsqueda, recomendado, populares y filtro.
- Menú: panel desde la derecha, cuatro grupos de navegación, cuenta/compras, información y preferencias. Incluye Inicio, ABOUT, TERMS, PRIVACY y CONTACTO; identifica la sección actual. Conserva cierre por X, exterior y Escape, foco contenido y retorno al control de origen.
- Pie: enlaces sin subrayados, áreas táctiles de 48 px, estados de hover, foco y selección, con colores adaptados al tema.
- Preferencias: sistema global `data-theme` y `data-motion`, variables CSS compartidas, persistencia en localStorage y sincronización de botones. Sin elección previa se respeta el tema del dispositivo. La preferencia se aplica en `<head>` antes del contenido para evitar destellos.
- Tema oscuro: fondos, textos, tarjetas, buscadores, filtros, formularios, fichas, carrito, pedidos de prueba, confirmaciones, información y 404. Las imágenes conservan sus colores; no se usa inversión.

## Video incluido

| Recurso | Resolución | Duración | Peso exacto |
|---|---|---|---:|
| `public/inicio/videos/manga-desktop.mp4` | 1280 × 720 horizontal | 7,96 s | 1.922.607 bytes |
| `public/inicio/videos/manga-mobile.mp4` | 540 × 960 vertical | 7,96 s | 934.478 bytes |
| `public/inicio/img/manga-desktop.webp` | 1280 × 720 | imagen alternativa | 71.520 bytes |
| `public/inicio/img/manga-mobile.webp` | 512 × 910 | imagen alternativa | 38.438 bytes |

Los MP4 son H.264, yuv420p, 24 fps, sin pista de audio y con `faststart`. Un fundido temporal de 0,5 s enlaza la cola y la cabecera. Los atributos `autoplay muted loop playsinline` están en el HTML; el video ocupa todo el fondo mediante `object-fit: cover`. La versión elegida se descarga después de mostrar el HTML y la imagen inicial. No se depende de enlaces temporales ni de Canva para visitar la web.

Si el navegador rechaza `play()`, se conserva la imagen alternativa. Con movimiento reducido, ahorro de datos o conexión declarada 2G se evita cargar el MP4. En las preferencias se puede desactivar el movimiento; si el sistema ya exige movimiento reducido, esa preferencia tiene prioridad. Desde la portada, Tab permite abrir el enlace «Preferencias de movimiento»; en los catálogos está dentro del menú.

Producción y fuentes originales: [especificación de generación y codificación](VIDEO-MANGA-PRODUCCION.json). El render se reproduce con `node scripts/render-video.js original-horizontal.mp4 original-vertical.mp4` y `FFMPEG_PATH` apuntando al ejecutable disponible. Los originales de generación no son necesarios para ejecutar la web.

## Archivos principales

Nuevos: `src/services/preferences.js`, `src/styles/temas.css`, `src/components/menu.js`, `src/components/footer.js`, `src/pages/error404.js`, `tests/navigation-theme.js`, los dos MP4 y dos WebP, el runtime estático de preferencias y este informe.

Modificados: los seis HTML, `app.js`, `style.css`, el encabezado compartido, controlador y CSS de inicio, servicio de video, adaptadores de tema, generador de HTML estático, script de render y pruebas de navegador. `src/services/theme.js` y `src/styles/theme.css` conservan las importaciones anteriores como adaptadores. El workflow existente sigue publicando `dist` con las seis entradas y la base `/IKIGAI_NO_KASHI/`.

## Referencias y límites

Figma MCP no está disponible. Los enlaces de diseño y prototipo no permitieron inspeccionar propiedades en esta sesión; se usaron las referencias guardadas en `docs/capturas/` y las instrucciones textuales, que tienen prioridad en esta revisión. No se afirma una comparación píxel a píxel con capas inaccesibles.

EDO, Amanojaku y MUSASHI siguen pendientes de sus archivos autorizados. Se conservan las alternativas configurables en `src/styles/global.css`; Satoshi se carga desde la distribución web oficial de Fontshare, con respaldo local. Se mantiene el recurso ilustrativo señalado para Taiyaki de matcha a falta de una fotografía verificable.

Supabase y una pasarela real no están configurados. Los formularios preparados reciben el tema oscuro, pero no se certifica autenticación, recuperación por correo, perfil remoto, RLS ni pagos reales. Los pedidos e historial de prueba son locales y están identificados como tales. No se modificó ninguna base de datos.

## Comprobaciones reales

`npm ci`, `npm test` (2/2), `npm run build`, `npm run test:browser`, `npm run test:static` y `npm run test:production` finalizaron correctamente. La compilación contiene exactamente los seis HTML previstos. Vite y producción se comprobaron en 320, 360, 375, 390, 393, 412, 430, 768, 820, 1024, 1280, 1366, 1440 y 1920 px. Las comprobaciones adicionales de tema, video, formularios, horizontal y zoom CSS 125 % se ejecutaron a 390 y 1440 px. Son viewports emulados en Edge, no pruebas en teléfonos físicos ni una certificación completa de WCAG.

| Control | Acción esperada | Resultado comprobado |
|---|---|---|
| Portada | Sin Play ni hamburguesa; tres enlaces reales | Correcto, incluso sin JavaScript y con sus solicitudes bloqueadas |
| Video | Autoplay, silencio, bucle y recurso adecuado | Correcto; dimensiones horizontal/vertical, duración y avance del tiempo verificados |
| Movimiento | Desactivar y guardar; reactivar | Correcto; imagen estática, preferencia persistente y reproducción al reactivar |
| Fallback | Rechazo de autoplay, ahorro de datos o movimiento reducido | Correcto; portada y enlaces siguen visibles; sin Play superpuesto |
| Encabezados | Perfil/carrito, logo centrado, tema/menú | Mismo orden y altura de 100 px en los tres catálogos; sticky y sin solapamientos |
| Lectura | Sin barra horizontal redundante | Correcto; recomendado, tres populares, búsqueda y género conservados |
| Menú | Abrir desde derecha; cuatro grupos y sección activa | Correcto; Inicio, información, cuenta, carrito, pedidos y preferencias probados |
| Cierre y teclado | X, exterior, Escape, foco contenido y regreso | Correcto; no reinicia filtros ni reabre paneles cerrados al retroceder |
| Pie | Sin subrayado, foco y selección | Correcto en estado normal, hover y foco; TERMS/PRIVACY conservan contexto |
| Tema | Guardar y aplicar también a formularios y ventanas | Correcto en seis páginas, fichas, carrito, compra, formularios de cuenta, historial local y confirmación |
| Preferencia del dispositivo | Oscuro por defecto; respetar elección posterior | Correcto; elección manual prevalece y los controles se sincronizan |
| Imágenes | Conservar recursos y colores | Decodificación correcta; sin inversión de fotografías ni portadas |
| Carrito compartido | Berserk 40 + mochi fresa 10 + Urban 80 | 3 unidades, 130 Bs; recarga conserva; dos Berserk dan 170 Bs y al disminuir vuelve a 130 Bs |
| Compra de prueba | Validar datos y evitar doble envío | Correcto; un registro local, confirmación y vaciado posterior al guardado |
| Persistencia y errores | Almacenamiento bloqueado sin vaciar pantalla | Correcto; selección conservada y aviso de error |
| Enlaces y 404 | URLs válidas recargables; URL anidada inválida con HTTP 404 | Correcto; logo y botón de error regresan al inicio |
| HTML sin Vite | HTTP y file:// en móvil y PC | Correcto, con tema y carrito compartido; contenido inicial también sin JavaScript |
| Responsive | Sin desbordamiento horizontal | Correcto en los 14 tamaños; horizontal y zoom complementarios aprobados |

Evidencia: [Vite](pruebas/manga-tema/vite.json), [producción](pruebas/manga-tema/produccion.json), [apertura sin Vite](pruebas/manga-tema/sin-vite.json), [video y tema móvil](pruebas/manga-tema/media-390.json), [video y tema PC](pruebas/manga-tema/media-1440.json).

## Lighthouse

Mediciones sobre la compilación servida localmente con `npm run preview`, realizadas secuencialmente, sin otras pruebas de navegador simultáneas. No representan mediciones de la red pública ni garantizan la misma puntuación en cada dispositivo.

| Página | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
|---|---|---:|---:|---:|---:|---|---|
| Inicio | Móvil | 100 | 100 | 100 | 100 | 1,2 s | 0,003 |
| Inicio | PC | 100 | 100 | 100 | 100 | 0,3 s | 0 |
| Lectura | Móvil | 99 | 100 | 100 | 100 | 2,2 s | 0,038 |
| Lectura | PC | 100 | 100 | 100 | 100 | 0,5 s | 0,024 |
| Postres | Móvil | 99 | 100 | 100 | 100 | 1,9 s | 0,019 |
| Postres | PC | 100 | 100 | 100 | 100 | 0,4 s | 0 |
| Gorros | Móvil | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| Gorros | PC | 100 | 100 | 100 | 100 | 0,5 s | 0 |

Resúmenes exportados: [Inicio](pruebas/manga-tema/lighthouse-index.json), [Lectura](pruebas/manga-tema/lighthouse-lectura.json), [Postres](pruebas/manga-tema/lighthouse-postres.json) y [Gorros](pruebas/manga-tema/lighthouse-gorros.json). Quedan oportunidades menores señaladas en los informes: JavaScript compartido sin usar en la primera vista, política de caché y entrega de algunas imágenes. Los informes completos locales se generan en `test-results/lighthouse/`.

## Capturas finales

| Pantalla | Móvil claro | PC claro | Móvil oscuro | PC oscuro |
|---|---|---|---|---|
| Inicio | [Ver](capturas/manga-tema/inicio-light-390.png) | [Ver](capturas/manga-tema/inicio-light-1440.png) | [Ver](capturas/manga-tema/inicio-dark-390.png) | [Ver](capturas/manga-tema/inicio-dark-1440.png) |
| Lectura | [Ver](capturas/manga-tema/lectura-light-390.png) | [Ver](capturas/manga-tema/lectura-light-1440.png) | [Ver](capturas/manga-tema/lectura-dark-390.png) | [Ver](capturas/manga-tema/lectura-dark-1440.png) |
| Postres | [Ver](capturas/manga-tema/postres-light-390.png) | [Ver](capturas/manga-tema/postres-light-1440.png) | [Ver](capturas/manga-tema/postres-dark-390.png) | [Ver](capturas/manga-tema/postres-dark-1440.png) |
| Gorros | [Ver](capturas/manga-tema/gorros-light-390.png) | [Ver](capturas/manga-tema/gorros-light-1440.png) | [Ver](capturas/manga-tema/gorros-dark-390.png) | [Ver](capturas/manga-tema/gorros-dark-1440.png) |
| Sobre nosotros | [Ver](capturas/manga-tema/sobre-nosotros-light-390.png) | [Ver](capturas/manga-tema/sobre-nosotros-light-1440.png) | [Ver](capturas/manga-tema/sobre-nosotros-dark-390.png) | [Ver](capturas/manga-tema/sobre-nosotros-dark-1440.png) |
| Error 404 | [Ver](capturas/manga-tema/404-light-390.png) | [Ver](capturas/manga-tema/404-light-1440.png) | [Ver](capturas/manga-tema/404-dark-390.png) | [Ver](capturas/manga-tema/404-dark-1440.png) |
| Menú | [Ver](capturas/manga-tema/menu-light-390.png) | [Ver](capturas/manga-tema/menu-light-1440.png) | [Ver](capturas/manga-tema/menu-dark-390.png) | [Ver](capturas/manga-tema/menu-dark-1440.png) |
| Preferencias | [Ver](capturas/manga-tema/preferencias-light-390.png) | [Ver](capturas/manga-tema/preferencias-light-1440.png) | [Ver](capturas/manga-tema/preferencias-dark-390.png) | [Ver](capturas/manga-tema/preferencias-dark-1440.png) |

Comparación anterior: [portada anterior móvil](capturas/arranque-video/inicio-video-390.png), [PC anterior](capturas/arranque-video/inicio-video-1440.png) y [pantalla vacía reproducida anteriormente](capturas/arranque-video/antes-lectura-sin-vite.png). Evidencia del movimiento: [segundo 0](capturas/manga-tema/video-segundo-0-1440.png), [2](capturas/manga-tema/video-segundo-2-1440.png), [4](capturas/manga-tema/video-segundo-4-1440.png) y [6](capturas/manga-tema/video-segundo-6-1440.png). El [índice de capturas](capturas/manga-tema/indice.json) registra URL, tamaño y tema de las 40 imágenes.

Para repetir las capturas: ejecutar producción y `TEST_URL=http://127.0.0.1:4173/IKIGAI_NO_KASHI/ node scripts/capture-current.js` (en PowerShell asignar antes `$env:TEST_URL`). Para ejecutar desde VS Code: `npm ci`, F5 y «IKIGAI: abrir web (Edge)»; también `npm run dev`. La versión publicada utiliza los archivos de `dist`, sin necesidad de Vite en el navegador.
