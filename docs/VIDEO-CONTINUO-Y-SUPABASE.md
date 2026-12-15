# Video continuo y estado de Supabase

## Diagnóstico verificable

La versión anterior publicada reprodujo el video en un contexto limpio de Edge, a 390 y 1440 px: `currentTime` avanzó y los píxeles decodificados cambiaron. Esa prueba no reproduce la configuración ni las preferencias guardadas del navegador de la autora, por lo que no se atribuye una causa única no comprobada a su pantalla estática.

Se encontraron tres condiciones frágiles en el código: el arranque esperaba `load` y un período de inactividad; la visibilidad dependía de `opacity: 0`, una transición y el primer evento `playing`; y una estimación de red «2g» detenía incluso videos ya descargados. Se elimina la espera, se usa visibilidad sin transición de opacidad y se recupera el estado también desde fotogramas decodificados y `timeupdate`. Se respetan movimiento reducido, ahorro de datos explícito y pestaña oculta; una estimación de velocidad de red no invalida una elección de movimiento completo.

Se añadieron reanudación en `pageshow`, foco y cambio de visibilidad, cambio de formato al cruzar el ancho móvil y reintento tras un gesto si el navegador bloqueó autoplay. El elemento de video permanece visible en el viewport para evitar restricciones de autoplay sobre elementos ocultos. El póster alternativo se coloca encima durante la carga y se retira al presentar un fotograma: no puede seguir tapándolo mientras `is-playing` esté activo. Los recursos incorporan una versión en la URL para evitar conservar el MP4 anterior en caché tras publicar.

## Nuevo renderizado

Escena e ilustraciones originales creadas mediante código en `scripts/video/manga-scene.js`. Cada hoja tiene geometría subdividida y curvatura dependiente del tiempo; fases, trayectorias, velocidades y giros independientes. Hay iluminación con sombras, profundidad, cámara periódica y partículas de tinta. Las páginas que salen del encuadre vuelven por sus recorridos continuos; no se invierte el video ni se aplica un fundido a negro.

El render usa 288 fotogramas a 24 FPS: el estado de `t=12` coincide exactamente, píxel por píxel en PNG, con `t=0`. El archivo solo almacena los instantes de 0 a 287/24, para que la unión sea el paso normal siguiente y no un fotograma final repetido. La decodificación de todos los fotogramas H.264 encontró cambios entre cada par consecutivo. La diferencia de la unión respecto del percentil 95 de los pasos normales fue 0,84 en PC y 1,06 en móvil; no aparece un salto luminoso excepcional en esa unión. Estas medidas complementan la revisión visual; no sustituyen la observación del navegador.

| Archivo | Resolución | Duración / FPS | Peso |
|---|---|---|---|
| `public/inicio/videos/manga-desktop.mp4` | 1280 × 720 | 12 s / 24 | 3.131.660 bytes |
| `public/inicio/videos/manga-mobile.mp4` | 540 × 960 | 12 s / 24 | 1.660.756 bytes |

Ambos son H.264 Constrained Baseline nivel 3.1/yuv420p, sin B-frames, con GOP de 48, faststart y sin pista de audio. Los pósteres están en `public/inicio/img/`. Three.js es una dependencia exclusiva de desarrollo; el visitante recibe MP4, WebP y los controles HTML existentes.

## Cuentas: bloqueo externo real

Se volvió a comprobar: no hay `.env`, faltan las tres variables públicas y GitHub no tiene variables configuradas. `IKIGAI_REQUIRE_SUPABASE` aún no está activado: hacerlo antes de disponer del proyecto impediría compilar y publicar las mejoras de video. El conector sigue devolviendo `not_installed` y no expone herramientas Supabase en esta sesión. Por eso el cliente es `null` y el aviso de cuentas sin conectar es correcto; no se ha ocultado.

Se preparó una autorización alternativa con la CLI oficial 3.6.0, usando endpoints oficiales y un perfil aislado. `npm run auth:supabase` abre el acceso en el navegador; la persona introduce el código únicamente en su terminal local. Nunca se solicita una contraseña o un token administrativo por chat. `.auth/` permanece excluido de Git. Esta autorización no equivale a haber creado el proyecto ni a haber aplicado SQL.

Después de autorizar, hay que localizar exclusivamente `ikigai-no-kashi` o crearlo nuevo, revisar las tablas existentes, aplicar el esquema solo si la base está vacía y después las migraciones aditivas y el catálogo. Las migraciones existentes fueron revisadas y las pruebas SQL locales siguen pasando. No se consultó ni modificó la base de Burgerhaus & Café y no se ejecutó SQL en Supabase remoto en esta revisión.

Pasos manuales completos: [CUENTAS-SUPABASE.md](CUENTAS-SUPABASE.md). En resumen: Dashboard → New project → nombre `ikigai-no-kashi`; SQL Editor para los archivos indicados; Authentication → Email/Password y Confirm email; URL Configuration para `lectura.html`; SMTP para clientes generales; Project URL y publishable key en `.env` y en GitHub → Settings → Secrets and variables → Actions → Variables. Completar también el project ref y activar `IKIGAI_REQUIRE_SUPABASE=true` cuando estén comprobados. Nunca usar `service_role` o `sb_secret_` en el frontend.

`npm run check:supabase` informa campos presentes/ausentes y, si están configurados, consulta los ajustes públicos de Auth. `npm run test:auth:real` sigue pendiente sin el proyecto y dos cuentas dedicadas autorizadas: no se presentan pruebas de interfaz como evidencia de usuarios reales.

## Métodos de prueba

`npm run test:video` observa más de un minuto real por tamaño, sin adelantar `currentTime`, y guarda una grabación del compositor, muestras de tiempo, fotogramas presentados, ciclos y visibilidad. También verifica que logo y enlaces mantengan sus posiciones y que el video se reanude al regresar. Las lecturas de píxeles se hacen después de grabar: una primera prueba leyéndolos en vivo bloqueó el renderizado de Edge y alteró la propia medición, por lo que se descartó ese ensayo y no se contó como aprobado.

La ruta acelerada de video en el entorno headless Windows se detuvo al final del ciclo y no generó fotogramas de captura de forma fiable. Una comparación del mismo archivo en Edge con `--disable-gpu --disable-accelerated-video-decode` sí completó el ciclo. Las grabaciones locales se prueban por esa ruta de software y se declara en el JSON; las opciones solo afectan al proceso de prueba. No se afirma que se hayan reproducido las condiciones de la GPU del equipo de la autora, ni que el archivo estuviese inmóvil originalmente en todos los navegadores. La codificación Baseline también reduce los requisitos del decodificador.

## Resultados locales finales

| Comprobación | Resultado real |
|---|---|
| Móvil, 390 × 844 | 64,471 s observados, cinco ciclos, 1.546 fotogramas presentados |
| PC, 1440 × 900 | 64,436 s observados, cinco ciclos, 1.546 fotogramas presentados |
| Visibilidad | Opacidad 1, video visible y póster oculto en todas las muestras de ambas observaciones |
| Primer plano | Posición y dimensiones del logo y accesos conservadas durante la observación |
| Reanudación | Visibility API controlada y navegación Lecturas → Atrás aprobadas |
| Registro de errores JS | Cero en las dos observaciones prolongadas |
| Pantalla grabada | Cambia entre todas las muestras de un segundo de los clips reales de 16 s |
| HTML estático | HTTP y `file://`, móvil/PC: contenido, tema, menú interior y carrito 130 Bs aprobados |
| Recorridos de producción | Navegación, búsqueda, compra invitada, tema y 404 aprobados en 320/390/1440/1920 px; CI repite la matriz completa |
| Indicador de carga | Logo decodificado, salida de seguridad y preferencia de movimiento reducido aprobados |
| `npm test` | Cinco pruebas aprobadas; incluye SQL local, no Supabase alojado |
| Registro/Auth remoto | **Pendiente**: no hay credenciales de proyecto ni autorización efectiva de CLI |

Las grabaciones son de Playwright/Edge en Windows con decodificación por software, no archivos de demostración sustituyendo a la web. [Móvil](videos/manga-continuo/inicio-390.mp4) · [PC](videos/manga-continuo/inicio-1440.mp4). Los clips muestran los segundos 4–20 de las grabaciones completas; los JSON [de reproducción](pruebas/video-continuo/reproduccion-local.json) y [de fotogramas](pruebas/video-continuo/fotogramas.json) conservan el alcance de la prueba. La evidencia incluye capturas reales [móvil](videos/manga-continuo/pantalla-390-2.png) y [PC](videos/manga-continuo/pantalla-1440-2.png), con una segunda imagen de cada tamaño en otro momento del mismo video.

Lighthouse 13.8 sobre preview local, Edge con decodificación por software: **100 en rendimiento, accesibilidad, buenas prácticas y SEO** en móvil y escritorio. LCP móvil 1,1 s / PC 0,3 s; CLS 0,003 / 0. El informe conserva oportunidades de mejora sobre volumen de descarga del video de escritorio, imágenes y solicitudes de renderizado. Estas puntuaciones no se atribuyen al servidor público ni a una sesión autenticada.

## Archivos de esta revisión

Modificados: `src/services/entrance-video.js`, CSS de Inicio, `index.html`, los dos MP4 y WebP, `metadata.json`, runtime generado de Inicio, `package.json`/lockfile, `.gitignore`, workflow de Pages, pruebas de navegador/estáticas, validación de duración en `navigation-theme.js`, capturador Lighthouse y README.

Nuevos: `scripts/video/manga-scene.js`, renderizador, auditor de fotogramas, generador de evidencia, wrapper de prueba y `tests/video-continuous.js`; autorización y diagnóstico de Supabase; este informe, las grabaciones, capturas y resultados. No se reescribieron los formularios existentes ni el esquema para aparentar una conexión, ni se cambiaron productos, precios o carrito.

## Pasos externos que faltan

1. En la terminal integrada de VS Code, ejecutar `npm run auth:supabase`. Si la ventana abierta antes caducó, este comando genera un acceso nuevo. Iniciar sesión en Supabase en el navegador, autorizar `IKIGAI-NO-KASHI-Codex` e introducir el código únicamente en esa terminal.
2. Una vez autorizado, verificar el proyecto exclusivo y aplicar la configuración descrita arriba. La consulta actual a la CLI respondió `Access token not provided`; por ello no se puede afirmar si el proyecto ya existe.
3. Completar las variables públicas del proyecto en `.env` y GitHub Actions, confirmar URLs y correo/SMTP. Preparar dos cuentas de prueba autorizadas y confirmadas en `.env.test`, excluido de Git.
4. Ejecutar `npm run check:supabase` y `npm run test:auth:real`. Hasta que esa prueba registre solicitudes y resultados reales no se certifican altas, recuperación, Storage o persistencia entre dispositivos.
