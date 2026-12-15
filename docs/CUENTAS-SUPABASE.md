# Cuentas, perfiles y conexión exclusiva de IKIGAI NO KASHI

## Estado comprobado

No existe `.env` en la carpeta del proyecto. El repositorio tampoco tenía variables ni secretos de Supabase. Por eso `createClient` no recibía URL/clave y `profile()` mostraba el aviso de cuentas no disponibles. Además, el cargador para HTML sin Vite solo entregaba `BASE_URL`: aunque Vite estuviera configurado, Live Server no recibía esa configuración.

La autora confirmó que aún no tiene identificado un proyecto exclusivo y autorizó preparar uno nuevo llamado **ikigai-no-kashi**, independiente de **Burgerhaus & Café**. No se accedió a la base de datos de Burgerhaus, no se copiaron credenciales de otros proyectos y no se ejecutaron cambios en Supabase remoto. La autora informó que añadió y autorizó Supabase; la comprobación posterior de herramientas todavía devolvió `not_installed`, sin conexiones disponibles. Esa discrepancia impide crear el proyecto desde esta sesión; no significa que se hayan configurado Auth o la base remota.

La interfaz y los servicios están implementados. **El registro, login, correo, Storage y persistencia remota no se consideran comprobados hasta conectar el proyecto y ejecutar sus pruebas reales.** Mientras falta la conexión, se presenta el formulario completo con un aviso breve; no se crean cuentas ficticias ni se oculta el motivo.

## Crear y autorizar el proyecto nuevo

Alternativa actual desde VS Code: `npm run auth:supabase` autoriza la CLI oficial mediante navegador y código introducido solo en la terminal. Usa un perfil aislado en `.auth/supabase/`; no pide tokens por chat ni configura otros proyectos. La revisión de video y el estado de esa conexión se documentan en [VIDEO-CONTINUO-Y-SUPABASE.md](VIDEO-CONTINUO-Y-SUPABASE.md). La autorización permite seguir con la configuración, pero no sustituye la creación del proyecto ni las variables de Vite/Pages.

1. En ChatGPT, abrir **Configuración → Aplicaciones**, buscar y añadir **Supabase**, y completar la autorización de la cuenta que administrará IKIGAI. Actualmente no está instalado/autorizado en esta sesión.
2. Si la creación se hace manualmente: abrir [Supabase Dashboard](https://supabase.com/dashboard), elegir **New project**, seleccionar la organización y escribir `ikigai-no-kashi`. Generar y guardar la contraseña de la base de datos fuera del chat. No seleccionar el proyecto Burgerhaus ni reutilizar su URL/ref.
3. Esperar a que el proyecto esté listo. En **Connect** o **Settings → API Keys**, obtener la **Project URL** y la clave **publishable** (`sb_publishable_...`). El identificador público es el prefijo de `https://IDENTIFICADOR.supabase.co`. Nunca copiar `sb_secret_...`, `service_role`, la contraseña de PostgreSQL ni tokens de administración al frontend.
4. Dentro del proyecto nuevo, abrir **SQL Editor → New query**. Revisar y ejecutar en orden: [schema.sql](../supabase/schema.sql), [migración de perfiles](../supabase/migrations/20261214_profiles.sql), [migración de carrito/pedidos](../supabase/migrations/20261214_commerce.sql) y [seed.sql](../supabase/seed.sql). El primero es para una base nueva; **no ejecutarlo sobre tablas existentes**. Las migraciones posteriores son aditivas, conservan datos y pueden repetirse. Ante datos o políticas previas diferentes, revisar el error antes de continuar, sin borrar tablas ni registros para resolverlo.
5. Las migraciones crean el bucket privado `ikigai-profile-media`, limitado a WebP de 2 MB. No volverlo público. Las carpetas son `UID/avatar/UUID.webp` y `UID/banner/UUID.webp`. El catálogo inicial inserta los 29 productos y sus precios confirmados, categorías y géneros, sin sustituir datos existentes. No inventa inventario ni habilita cobros.

## Habilitar correo y redirecciones

En **Authentication → Sign In / Providers → Email**, habilitar correo/contraseña y mantener **Confirm email**. En **Authentication → URL Configuration** configurar:

- Site URL: `https://xmurderessx.github.io/IKIGAI_NO_KASHI/lectura.html`.
- Redirect URLs: esa misma URL, `http://127.0.0.1:5173/IKIGAI_NO_KASHI/lectura.html` y `http://localhost:5173/IKIGAI_NO_KASHI/lectura.html`.
- Si se prueba Live Server, añadir **su URL exacta** de `lectura.html`, por ejemplo `http://127.0.0.1:5500/lectura.html`, según la carpeta que sirva VS Code. Para confirmaciones de producción, evitar URLs locales como destino predeterminado.

La app envía confirmación y recuperación a `lectura.html`, donde el SDK procesa la sesión y `PASSWORD_RECOVERY` abre el cambio de contraseña. El callback no se envía al 404 ni a la portada sin cliente de Auth. No es necesario añadir nuevos HTML. Referencias oficiales: [contraseñas](https://supabase.com/docs/guides/auth/passwords), [redirecciones](https://supabase.com/docs/guides/auth/redirect-urls).

Para permitir confirmación y recuperación a clientes ajenos al equipo, configurar **SMTP personalizado** en Authentication. El correo integrado de Supabase está limitado a destinatarios del equipo y, al consultar la documentación, a dos mensajes por hora; no se promete entrega a usuarios generales con ese servicio. Las credenciales SMTP se configuran **solo en Supabase**, nunca en `.env` del frontend ni en GitHub Pages. Ver [SMTP oficial](https://supabase.com/docs/guides/auth/auth-smtp). No se desactiva la confirmación para aparentar que el registro funciona.

## Conexión local y publicación

Si no existe `.env`, copiar `.env.example` y completar únicamente los valores del proyecto IKIGAI:

```dotenv
VITE_SUPABASE_URL=https://IDENTIFICADOR.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=CLAVE_PUBLICA_DEL_PROYECTO
VITE_SUPABASE_PROJECT_REF=IDENTIFICADOR
IKIGAI_REQUIRE_SUPABASE=true
```

Estos son nombres de ejemplo, no credenciales válidas. Reiniciar Vite con `npm run dev`. Las variables `VITE_` se hacen públicas por definición: RLS protege los datos, no el ocultamiento de la clave publishable.

En el repositorio **xMurderessx/IKIGAI_NO_KASHI → Settings → Secrets and variables → Actions → Variables → New repository variable**, crear las mismas cuatro variables. Guardar `IKIGAI_REQUIRE_SUPABASE=true` después de comprobar el proyecto. Ejecutar **Actions → Publicar en GitHub Pages → Run workflow → main**. Pages es estático y no lee `.env` al visitar la página; los valores deben existir **durante la compilación**.

`scripts/prepare-static.js` incorpora solo URL/clave públicas en `#ikigai-public-config`. El cargador estático utiliza esos dos valores; nunca copia todo el entorno. Vite usa el modo correspondiente y las mismas fuentes de datos. `npm run prepare:static` prepara desarrollo/Live Server; `npm run build` prepara producción. La compilación rechaza claves administrativas, una configuración parcial y un identificador de proyecto incompatible. Con `IKIGAI_REQUIRE_SUPABASE=true`, también rechaza la ausencia de configuración.

Los catálogos y el carrito invitado siguen visibles por `file://`, pero **el acceso a cuentas requiere HTTP/HTTPS**: usar F5 en VS Code, Vite, Live Server o la URL publicada.

## Funcionamiento implementado

- Login: correo, contraseña, ojo accesible, Recordarme, recuperación, registro, carga y protección contra doble envío. Sin Recordarme, el SDK usa `sessionStorage`; con Recordarme, `localStorage`. Se guardan tokens administrados por Supabase, nunca contraseñas ni usuarios simulados.
- Registro: nombre, usuario, correo, contraseña repetida y consentimiento. Los términos se leen sin abandonar el formulario. La disponibilidad del nombre se consulta con una función que devuelve solo un booleano; la restricción única protege las altas concurrentes.
- Perfil: banner y avatar superpuesto, nombre, usuario, biografía, géneros, edición y vista previa. Seis decoraciones originales: Sakura, Manga clásico, Tokio nocturno, Kawaii, Gótico y Minimalista; cuatro marcos y cuatro avatares predeterminados. Afectan solo al espacio personal.
- Imágenes: JPEG/PNG/WebP de hasta 8 MB al seleccionar; verificación de cabecera, decodificación, recorte con zoom/desplazamiento y conversión local a WebP. Avatar 512×512 y banner 1280×400, hasta 2 MB. URLs firmadas para mostrar archivos privados. Si falla el guardado de perfil después de subir archivos, se intenta retirar solo los nuevos archivos de esa operación; no se eliminan fotografías anteriores automáticamente.
- Base de datos: `profiles` enlaza con `auth.users`, tiene valores limitados, username único y marcas de tiempo del servidor. El trigger crea el perfil tras el alta y conserva los existentes. RLS limita perfiles, favoritos, carrito y pedidos a su propietario; también hay guardas restrictivas para políticas previas y accesos anónimos.
- Carrito: el invitado conserva el comportamiento local. Tras autenticar, se prepara sincronización por usuario, merge inicial acotado a 99 y una bandeja de salida para cambios pendientes de red. No se vacía por un fallo de conexión.
- Pedidos: siguen siendo **de prueba, sin cobro ni envío**. Invitados: almacenamiento local. Usuarios autenticados: `ikigai_record_demo_order` registra antes de vaciar, calcula precios del catálogo del servidor y reutiliza el identificador en los reintentos. No usa `place_test_order` ni modifica inventario real. La migración retira al navegador el permiso de ejecutar esa función antigua que descontaba inventario, conservando su definición para revisión administrativa.

## Fotografías y elementos pendientes

Las cuatro categorías de Postres usan fotografías auténticas de Commons, descargadas y convertidas a WebP en 240, 480 y 720 px. La información de autoría/licencia está en `src/data/photo-credits.js` y se puede abrir bajo **Créditos de fotografías**, fuera de los botones. Se conservan los archivos originales del proyecto como referencia; ninguna foto comercial nueva fue generada por IA.

Las 17 imágenes individuales de aspecto fotográfico originales se conservan; no se atribuye una procedencia nueva que no se haya verificado. **Taiyaki de matcha** no tiene una fotografía verificable del relleno verde: se muestra «Fotografía no disponible», con su precio y compra conservados. No se usa un taiyaki de helado ni la ilustración anterior para aparentar la foto faltante.

Las cuatro bebidas usan las fotos reales ya documentadas. No se encontraron fotos autorizadas que acrediten la composición exacta de los cuatro combos y las cuatro promociones; se mantienen sus textos y consultas, sin inventar fotografías, precios o contenido de las ofertas.

Mangas: no se verificaron fotos autorizadas a 15–30° de **las mismas ediciones/tomos** de los cuatro productos. Se mantienen los recursos originales, incluida la fotografía frontal existente de Berserk 1; no se simula grosor con CSS ni se sustituye un tomo por otro. La ficha permite ampliar la imagen disponible; favoritos y carrito utilizan el mismo recurso. Pendientes de foto angular: El chico que me gusta no es un chico 2, One Piece 1, Berserk 1 y Chainsaw Man 1, según los recursos originales; la editorial/edición exacta debe contrastarse antes de una sustitución.

## Pruebas separadas por tipo

- `npm test`: validaciones, carrito y **PostgreSQL local en memoria** con PGlite. Ejecuta las migraciones, las repite, comprueba 29 productos, crea dos usuarios de contexto SQL y prueba RLS, Storage como tabla y pedido idempotente por 130 Bs. No prueba el servidor Auth ni el servicio Storage alojados.
- `npm run test:account-ui`: interfaz con respuestas HTTP controladas, sin servidor real. Comprueba registro con confirmación, usuario ocupado, un solo login por doble envío, preview, recortes, dos subidas, favoritos, persistencia del SDK y un segundo contexto. Los resultados se identifican explícitamente como **NO Supabase real**.
- `npm run test:auth:real`: requiere configuración y dos cuentas/alias dedicados en `.env.test`, con `IKIGAI_TEST_EMAIL`, `IKIGAI_TEST_PASSWORD`, `IKIGAI_SECOND_TEST_EMAIL` y `IKIGAI_SECOND_TEST_PASSWORD`. Los correos deben contener el identificador `ikigai-test`. La prueba puede crear esas cuentas autorizadas; si falta confirmar sus correos, lo informa. `IKIGAI_TEST_RECOVERY=true` permite solicitar recuperación al correo de prueba, cuya entrega/apertura debe verificarse aparte. Nunca usa service_role. Si falta configuración, genera un informe **PENDIENTE**, sin solicitudes ni resultados fingidos.
- Navegador: `npm run test:browser` con Vite; `npm run test:production` con preview propio; `npm run test:static` para HTTP sin Vite y apertura directa. Se conservan búsquedas/filtros, carrito mixto 130/170 Bs, fichas, menús, tema, video, 404 y estados sin JavaScript.

## Resultados funcionales comprobados

| Control o recorrido | Acción esperada | Resultado comprobado |
|---|---|---|
| HTML de entrada y catálogos | Contenido sin depender de Supabase/JavaScript | Aprobado por HTTP y `file://`, a 390 y 1440 px; portada sin Play ni hamburguesa |
| Lectura, Postres y Gorros | Buscar por texto, Enter y lupa; limpiar | Aprobado; SVG presente y contexto conservado al cerrar ficha |
| Carrito compartido | Berserk + Mochi de fresa + Urban Dusty Rose | 130 Bs; 170 Bs al aumentar Berserk; vuelve a 130 Bs al disminuir |
| Compra de invitado | Validar y evitar doble pedido | Un pedido local de prueba; carrito vaciado después de guardar |
| Menú, tema y rutas | Navegar, recargar, volver, cerrar con Escape y mostrar 404 real | Aprobado en Vite y preview; tema persistente e imágenes sin invertir |
| Responsive | Sin desbordamientos en la matriz de tamaños | Vite: 14 tamaños, de 320 a 1920 px. Producción: ocho anchos solicitados y repetición final a 390/1440 px |
| Formularios de cuenta | Validación, ojo, confirmación y términos | Aprobado en navegador; no equivale a registro remoto |
| Perfil y recorte | Previsualizar, subir, guardar, reintentar y recuperar | Aprobado con respuestas HTTP controladas; **no Supabase real** |
| RLS y SQL | Aislar dos usuarios, proteger archivos y calcular pedido | Aprobado en PostgreSQL local; cinco pruebas unitarias/SQL en total |
| Logotipo de carga | Aparecer durante demora real y retirarse con seguridad | Aprobado con fuente retrasada de forma controlada; sin esperar video/Supabase ni imponer duración mínima |
| Autenticación y Storage alojados | Alta, correo, recuperación, persistencia entre dispositivos | **Pendiente** por falta de conexión al proyecto exclusivo |

Evidencias de alcance explícito en [pruebas/cuentas-fotos](pruebas/cuentas-fotos/). Las primeras capturas concurrentes agotaron el tiempo de espera de Edge; al ejecutar las comprobaciones en secuencia finalizaron correctamente. No se atribuye ese fallo del capturador a una pantalla vacía de la tienda. No se reprodujo una pantalla vacía en los entornos finales comprobados.

## Archivos de esta revisión

Nuevos: componentes `account.js`, `profile-art.js`, `search.js`; servicios `profiles.js`, `profile-images.js`, `cart-sync.js`, `motion.js`; utilidad `utils/account.js`; estilos `account.css`, `motion.css`; las dos migraciones SQL, `seed.sql` y su generador; pruebas `account.test.js`, `database.test.js`, `accounts-browser.js`, `account-ui-mock.js`, `auth-real.js`, `loading-browser.js`; doce WebP de categorías con licencias; esta guía y sus evidencias.

Modificados: `app.js`, servicio Supabase, componentes de catálogo y extras, datos de extras/créditos, entrada de Inicio y estilos globales; `.env.example`, `package.json` y lockfile; preparador/cargador estático, los seis HTML y runtimes generados; workflow Pages, pruebas existentes, capturador, README y documentación de fotografías. Se conservaron los 29 productos, precios, índices del carrito, URLs y video de manga existente.

## Ejecutar desde Visual Studio Code

Abrir la carpeta del proyecto, usar la terminal integrada y ejecutar `npm ci` y `npm run dev`. Abrir la URL de Vite bajo `/IKIGAI_NO_KASHI/`. También se mantiene F5 configurado en `.vscode/`. Para producción: `npm run build` y `npm run preview`. La apertura directa muestra los catálogos y permite el carrito invitado, pero las cuentas requieren HTTP/HTTPS y configuración del proyecto correcto.

Para repetir: `npm test`, `npm run test:static`, `npm run test:browser` con Vite iniciado, `npm run test:production` y `npm run audit` con preview en 4173. Los resultados de autenticación real tienen un comando separado y nunca se sustituyen por los de la interfaz controlada.

## Rendimiento medido de la compilación local

Lighthouse 13.8, Edge sin interfaz, preview de Vite. Cada página se midió por separado en móvil y escritorio. No son puntuaciones del servidor público ni de la sesión autenticada.

| Página | Rendimiento móvil / PC | Accesibilidad / buenas prácticas / SEO | LCP móvil / PC | CLS móvil / PC |
|---|---|---|---|---|
| Inicio | 100 / 100 | 100 / 100 / 100 en ambos | 1,1 s / 0,3 s | 0,003 / 0 |
| Lectura | 97 / 100 | 100 / 100 / 100 en ambos | 2,5 s / 0,5 s | 0 / 0 |
| Postres | 100 / 100 | 100 / 100 / 100 en ambos | 1,9 s / 0,5 s | 0 / 0 |
| Gorros | 98 / 100 | 100 / 100 / 100 en ambos | 2,4 s / 0,6 s | 0 / 0 |

Los informes conservan las oportunidades pendientes sobre JavaScript no utilizado, imágenes, caché y solicitudes que bloquean el renderizado. No se afirma que Lectura esté por debajo de 2,5 s cuando el valor mostrado es 2,5 s. `npm ci` finalizó correctamente y reportó cero vulnerabilidades; `npm test` y la compilación volvieron a pasar después de esa instalación.

## Capturas finales reales

Las 56 capturas de la interfaz publicada por preview están en [capturas/cuentas-fotos](capturas/cuentas-fotos/), con URL, tema y tamaño en `indice.json`. Se revisaron visualmente la portada, los catálogos, formularios y modo oscuro. Las referencias originales permanecen intactas en las carpetas anteriores; las propiedades internas de Figma no estuvieron disponibles en esta revisión y no se certifica Pixel Perfect.

| Pantalla | Móvil, 390 px | PC, 1440 px |
|---|---|---|
| Portada | [Ver](capturas/cuentas-fotos/inicio-light-390.png) | [Ver](capturas/cuentas-fotos/inicio-light-1440.png) |
| Lectura | [Ver](capturas/cuentas-fotos/lectura-light-390.png) | [Ver](capturas/cuentas-fotos/lectura-light-1440.png) |
| Postres | [Ver](capturas/cuentas-fotos/postres-light-390.png) | [Ver](capturas/cuentas-fotos/postres-light-1440.png) |
| Gorros | [Ver](capturas/cuentas-fotos/gorros-light-390.png) | [Ver](capturas/cuentas-fotos/gorros-light-1440.png) |
| Sobre nosotros | [Ver](capturas/cuentas-fotos/sobre-nosotros-light-390.png) | [Ver](capturas/cuentas-fotos/sobre-nosotros-light-1440.png) |
| Menú | [Ver](capturas/cuentas-fotos/menu-light-390.png) | [Ver](capturas/cuentas-fotos/menu-light-1440.png) |
| Error 404 | [Ver](capturas/cuentas-fotos/404-light-390.png) | [Ver](capturas/cuentas-fotos/404-light-1440.png) |
| Login | [Ver](capturas/cuentas-fotos/cuenta-login-light-390.png) | [Ver](capturas/cuentas-fotos/cuenta-login-light-1440.png) |
| Registro oscuro | [Ver](capturas/cuentas-fotos/cuenta-register-dark-390.png) | [Ver](capturas/cuentas-fotos/cuenta-register-dark-1440.png) |

Evidencia adicional: [logo de carga con demora controlada](capturas/cuentas-fotos/logo-carga-controlada.png), [Postres oscuro con lupa](capturas/cuentas-fotos/buscador-postres-dark-390.png) y fotogramas reales `video-segundo-*`. **Las capturas `interfaz-controlada-*` muestran la personalización contra respuestas HTTP de prueba, no una cuenta Supabase real**: [perfil móvil](capturas/cuentas-fotos/interfaz-controlada-perfil-movil.png), [perfil PC](capturas/cuentas-fotos/interfaz-controlada-perfil-pc.png), [perfil oscuro](capturas/cuentas-fotos/interfaz-controlada-perfil-pc-oscuro.png) y [vista previa](capturas/cuentas-fotos/interfaz-controlada-vista-previa-movil.png).

Pendientes externos: conexión efectiva a Supabase, creación/verificación del proyecto exclusivo, aplicación remota de SQL y configuración de correo. Recursos pendientes: archivos autorizados EDO/Amanojaku/Musashi, foto de Taiyaki matcha, fotografías angulares de los cuatro tomos y fotografías verificadas de las ofertas/combos. Las imágenes individuales originales conservadas no se presentan como nuevas fotografías cuya procedencia se haya verificado en esta revisión.
