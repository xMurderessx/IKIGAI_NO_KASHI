# IKIGAI NO KASHI

**Cuentas y perfiles (revisión vigente):** [diagnóstico, configuración exclusiva de Supabase, fotos y pruebas](docs/CUENTAS-SUPABASE.md). Falta crear/conectar `ikigai-no-kashi`; no se utilizó Burgerhaus & Café. La interfaz completa está preparada, pero no se afirma que Auth, correo o Storage reales funcionen sin configurar y probar ese proyecto.

**Revisión vigente:** [portada manga, encabezado común y tema global](docs/NAVEGACION-TEMA-MANGA.md). La portada no tiene Play ni hamburguesa; los tres catálogos comparten el encabezado y el menú lateral derecho. El tema y la desactivación de animaciones se conservan entre páginas. Los seis HTML contienen contenido real y funcionan también sin procesarlos mediante Vite; [diagnóstico del arranque](docs/ARRANQUE-VIDEO-TEMA.md).

Última revisión de botones, navegación y composición: [informe y tabla de comprobaciones](docs/AJUSTES-VISUALES-UX.md), con [capturas finales de móvil y PC](docs/capturas/ajustes-ux/).

**Arquitectura actual multipágina:** index.html es la entrada; lectura.html, postres.html y gorros.html son catálogos independientes. El menú enlaza a esos archivos y a sobre-nosotros.html. 404.html es la página de error. Consulta [el informe actualizado](docs/MULTIPAGINA.md); las referencias a rutas hash de los informes anteriores son históricas.

Proyecto universitario en HTML, CSS y JavaScript con Vite. Se conservan logotipo, Nanum Brush Script, colores, portadas y composición del código recibido. No se migró a React porque la tecnología existente puede mantenerse.

Revisión Mobile First realizada y comprobada en 14 resoluciones. Se mantiene pendiente el acceso a Figma para certificar fidelidad y la configuración de Supabase para cuentas reales. Consulta [INFORME.md](INFORME.md), [captura móvil](docs/capturas/movil.png) y [captura de PC](docs/capturas/escritorio.png).

## Ejecutar

Requiere Node.js 22 o superior y npm.

```sh
npm install
npm run dev
```

Abre la dirección indicada por Vite. En PowerShell, si la política de scripts impide ejecutar npm, usa `npm.cmd`.

En VS Code, después de `npm ci`, presiona **F5** y selecciona **IKIGAI: abrir web (Edge)** o **Chrome**. La tarea local inicia Vite en 5173. También puedes usar **Terminal → Ejecutar tarea → IKIGAI: iniciar Vite**, o `npm start` para abrir el navegador. Si ya hay otro servidor en 5173, detenlo con Ctrl+C antes de iniciar la tarea.

Los HTML fuente se pueden abrir con Live Server o directamente para consultar el catálogo y usar el modo de demostración. La apertura `file://` y el carrito entre archivos se comprobaron en Edge; el comportamiento de almacenamiento de archivos locales depende del navegador. Para la presentación y la conexión con Supabase se recomienda HTTP mediante Vite.

`npm run prepare:static` actualiza las regiones HTML marcadas y las copias clásicas de `public/runtime/` a partir de los mismos componentes. Se ejecuta automáticamente antes de `dev` y `build`. Después de modificar componentes, datos o JavaScript, ejecútalo antes de probar sin Vite. No edites a mano los bundles generados.

Cada apartado tiene su controlador, estilo y acceso a datos en `src/pages/inicio/`, `src/pages/lecturas/`, `src/pages/postres/` y `src/pages/gorras/`. Las entradas anteriores siguen como enlaces de compatibilidad; las URL HTML no cambian. Los componentes y servicios compartidos permanecen en `src/components/`, `src/services/` y `src/utils/`.

El video manga está en `public/inicio/videos/manga-desktop.mp4` y `manga-mobile.mp4`, con imágenes WebP en `public/inicio/img/`. Para volver a codificar los originales se utiliza `node scripts/render-video.js original-horizontal.mp4 original-vertical.mp4`, indicando `FFMPEG_PATH` si ffmpeg está instalado en otra ubicación. El sitio publicado usa los MP4 incluidos y no necesita ffmpeg ni Canva durante la navegación.

Las paletas están centralizadas en `src/styles/temas.css` y las preferencias en `src/services/preferences.js`. Se aplican antes del primer dibujo y siguen el dispositivo si no hay elección guardada. En el menú de cada catálogo → Preferencias puedes cambiar el tema o desactivar animaciones. Desde la portada, Tab muestra «Preferencias de movimiento». No hay controles visibles de reproducción sobre el fondo.

`npm run test:static` comprueba los HTML por HTTP sin Vite y por `file://`, además del carrito y el tema. El workflow ejecuta estas pruebas antes de publicar.

```sh
npm test
npm run build
npm run preview
```

Para repetir las pruebas de navegador, instala Microsoft Edge, inicia el servidor en el puerto 5173 y ejecuta `npm run test:browser` en otra terminal. La ruta local incluye `/IKIGAI_NO_KASHI/`. Se generan capturas y resultados en `test-results/`. Para probar producción inicia `npm run preview -- --port 4173` y configura `TEST_URL=http://127.0.0.1:4173/IKIGAI_NO_KASHI/` en el entorno del comando de prueba. El navegador de pruebas usa un contexto aislado.

`npm run audit` ejecuta Lighthouse móvil y escritorio sobre esa dirección de producción. Puedes cambiarla con `TEST_URL`; en otros equipos indica la ruta de Chrome/Edge con `CHROME_PATH`. Los informes completos se guardan en `test-results/lighthouse/`.

Después de `npm run build`, puedes ejecutar `npm run test:production`: inicia y detiene su propio servidor y ejecuta los 14 tamaños. GitHub Actions usa este comando con Chromium. Para Windows se usa Edge por defecto; `BROWSER_CHANNEL` permite cambiar el canal.

## Datos y demostración

El catálogo contiene cuatro mangas, 18 postres y siete gorras. Postres y Gorros se reconstruyeron siguiendo las pantallas del prototipo público y sus imágenes originales. Incluye Mochis, Taiyaki, Dorayaki, Dango, Bebidas, Promociones y Combos. Consulta [la actualización](docs/POSTRES-Y-GORROS.md) para sus referencias y límites. No se recibió inventario: 99 es un límite técnico, no stock confirmado.

La fuente confirmada de Postres es MUSASHI. Faltan los archivos autorizados EDO, Amanojaku y Musashi; sus alternativas temporales son configurables en src/styles/global.css. Satoshi utiliza la distribución web oficial de Fontshare, con Inter como respaldo local. Darumadrop One y Nanum son alternativas temporales; sus licencias están en src/assets/fonts y OFL.txt.

El carrito invitado usa `localStorage` (`ikigai`). Los pedidos son **de prueba**, sin cobro ni envío: `ikigai-demo-orders` para invitados. Con Supabase configurado y las migraciones aplicadas, se prepara sincronización de carrito por usuario y registro remoto mediante `ikigai_record_demo_order`. El borrador usa `sessionStorage`. No se solicitan tarjetas ni CVV.

`npm run optimize` regenera las portadas y fuentes. Se conservan PNG, TTF y WebP completos sin pérdida. Las variantes de pantalla usan WebP de calidad 95. Nanum tiene una variante latina de 18,6 KB y respaldo completo para otros caracteres; el aspecto tipográfico se conserva. La licencia está en OFL.txt. El componente compartido `src/components/catalog.js` genera tanto el HTML inicial como los resultados del buscador para evitar duplicación y saltos de contenido.

## Conectar Figma

Conecta el plugin Figma desde ChatGPT con una cuenta que tenga permiso de lectura sobre [el archivo original](https://www.figma.com/design/PX2l7LKLMXDp09VLHr1XFm/IKIGAI-NO-KASHI---FINAL?node-id=0-1). Si la integración no da acceso a las capas, se necesitarán exportaciones por pantalla y dispositivo, especificaciones tipográficas y de espaciado, recursos originales y conexiones del prototipo.

## Conectar Supabase

Puedes autorizar la herramienta oficial desde la terminal integrada con `npm run auth:supabase`. Abre el navegador y solicita un código que debes introducir **en la misma terminal**, nunca en el chat. Utiliza el perfil privado `.auth/supabase/ikigai.yaml`; no modifica los perfiles de otros proyectos. Después de configurar el proyecto exclusivo, `npm run check:supabase` verifica las variables y el acceso a Auth sin mostrar sus valores. El asistente de autorización no crea por sí solo la base de datos: revisa los pasos siguientes.

1. Crear/conectar el proyecto exclusivo **ikigai-no-kashi** siguiendo [esta guía](docs/CUENTAS-SUPABASE.md). No utilizar la base, URL ni credenciales de Burgerhaus & Café.
2. Completar URL, publishable key y project ref en `.env` y en las variables de GitHub Actions. `.env` permanece excluido. Una configuración parcial o una clave administrativa impide compilar.
3. En la base nueva, revisar y ejecutar `supabase/schema.sql`, las dos migraciones de `supabase/migrations/` y `supabase/seed.sql`, en ese orden. Las migraciones fueron ejecutadas y comprobadas en PostgreSQL local en memoria; esto no equivale a haberlas aplicado en Supabase remoto.
4. Configurar Email/Password, confirmación, redirecciones a `lectura.html` y SMTP para correos generales. No desactivar la confirmación para aparentar una prueba correcta.
5. El SDK gestiona tokens con sessionStorage o localStorage según Recordarme; nunca se guardan contraseñas. `profiles`, favoritos y Storage privado están preparados para persistencia por usuario, sujetos a RLS.
6. `npm run test:auth:real` requiere el proyecto confirmado y dos cuentas dedicadas. Sin ellas registra PENDIENTE. `npm run test:account-ui` usa respuestas controladas y se identifica como NO Supabase real. Consulta la guía para repetirlas sin confundir resultados.
7. `ikigai_record_demo_order` registra pedidos de prueba con total del servidor e idempotencia; no cobra ni toca inventario. La migración conserva la definición antigua de `place_test_order`, pero revoca su ejecución desde el navegador porque descontaba inventario.

Referencias: [Auth por contraseña](https://supabase.com/docs/guides/auth/passwords), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Subir a GitHub

El destino autorizado es exclusivamente [xMurderessx/IKIGAI_NO_KASHI](https://github.com/xMurderessx/IKIGAI_NO_KASHI), rama `main`. Conserva su historial y no uses push forzado. No subas `.env`, `node_modules`, `dist`, `.auth`, `.tools` ni resultados locales; están excluidos. Las evidencias seleccionadas están en docs. La configuración de identidad y credenciales de este proyecto debe ser local; no cambies la configuración global de otros proyectos.

## Publicar en GitHub Pages

Cuando decidas publicar, selecciona Settings → Pages → Source → GitHub Actions en tu repositorio. Si utilizarás Supabase, configura las variables públicas `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en Settings → Secrets and variables → Actions → Variables.

El workflow `.github/workflows/pages.yml` se activa con push a `main` y también manualmente. Compila y publica los seis HTML y sus recursos de `dist`. Vite utiliza `base: '/IKIGAI_NO_KASHI/'`. Los apartados tienen URLs HTML independientes; los hashes solo representan fichas, carrito u otros estados internos de cada documento. El contenido de Postres se selecciona mediante `?seccion=mochis`, por ejemplo. GitHub Pages utiliza 404.html para las URLs inexistentes. Consulta el informe vigente en docs/MULTIPAGINA.md.

Referencia: [publicación estática con Vite](https://vite.dev/guide/static-deploy.html).

## Video continuo de manga

La portada incluye ahora hojas CSS independientes del video. Se mueven automáticamente aunque falle el MP4, se bloquee autoplay o no ejecute JavaScript. Los accesos tienen forma de cápsula y la composición se adapta también al celular horizontal. Consulta [la revisión vigente de portada](docs/PORTADA-HOJAS-Y-BOTONES.md). `npm run test:entrance` comprueba más de 64 segundos por tamaño con todos los MP4 bloqueados, además del responsive, las interacciones y movimiento reducido.

La revisión vigente utiliza dos MP4 H.264 locales de 12 segundos y 24 FPS, sin audio. Las hojas se renderizan como geometría 3D deformable, con ilustraciones originales, luces, sombras y trayectorias periódicas. El centro queda oscuro para el logo y los enlaces HTML. No hay botón Play ni controles nativos. El póster WebP se mantiene cuando hay movimiento reducido, ahorro de datos o autoplay bloqueado.

`npm run test:video` inicia preview, observa 64 segundos reales por formato y guarda grabaciones WebM y métricas en `test-results/video-continuo/`. También acepta `TEST_URL` para comprobar GitHub Pages. Requiere el codificador de Playwright: `npx playwright install ffmpeg` si falta en Windows. En CI se instala con Chromium y se ejecuta antes del despliegue.

Para regenerar el fondo: instala las dependencias de desarrollo, indica `FFMPEG_PATH` si corresponde y ejecuta `npm run render:manga`. Three.js solo se utiliza durante este renderizado, sin añadirse al JavaScript de la tienda. `scripts/check-video-loop.js` comprueba todos los fotogramas y la unión del archivo codificado. Consulta [el informe de esta revisión](docs/VIDEO-CONTINUO-Y-SUPABASE.md).
