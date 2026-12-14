# Corrección de portada, navegación y arquitectura multipágina

## Resultado

La portada es HTML estático independiente del catálogo y de Supabase. Contiene el logotipo original, fondo negro, lema «El rincón de Tokio» y los accesos Lectura, Postres y Gorros. El orden sigue la captura del nodo 13:226 disponible en docs. La raíz ya no muestra mangas.

Vite compila seis entradas: index.html, lectura.html, postres.html, gorros.html, sobre-nosotros.html y 404.html. Cada catálogo tiene su URL y HTML inicial propios. Sus subcategorías se conservan con el parámetro `seccion`; los hashes quedan limitados a estados internos como una ficha o el carrito, no sustituyen las páginas principales.

Se conservan los cuatro mangas, los 18 postres y las siete gorras, sus imágenes y precios. El carrito utiliza la misma clave localStorage en todos los documentos, manteniendo los índices previos.

## Fallos y correcciones comprobadas

- La raíz anterior era el catálogo de mangas y la navegación alternaba apartados dentro del mismo documento. Se reemplazó por la portada y enlaces HTML reales.
- El menú contenía carrito, cuentas, pedidos de prueba y enlaces adicionales. Ahora tiene exclusivamente cuatro destinos principales y marca la página activa. Los iconos conservan perfil y carrito.
- El logotipo devuelve a index.html desde los cuatro documentos interiores.
- La página 404 falló inicialmente desde una ruta anidada porque sus recursos relativos apuntaban a una carpeta inexistente. Se corrigió la base y se verificó el regreso absoluto a `/IKIGAI_NO_KASHI/index.html`.
- Se protegió la creación del cliente Supabase ante configuración inválida. La portada no importa la tienda ni el cliente externo.
- Se comprobó que el almacenamiento bloqueado produce un aviso al intentar guardar el carrito, sin impedir consultar los productos.
- Windows bloqueó npm ci porque esbuild.exe seguía abierto por un servidor de pruebas. Se cerraron solo los procesos de este proyecto y npm ci volvió a funcionar.
- No se reprodujo la pantalla vacía intermitente de la versión pública anterior. No se atribuye una causa concreta sin evidencia. Se verificaron expresamente escenarios sin JavaScript, módulos bloqueados y almacenamiento no disponible.

## Referencias, datos y tipografías

Se revisaron las capturas de la portada, Postres y Gorros conservadas en docs. El archivo de diseño, la actualización 3:1491 y el tablero del mapa respondieron 403; Figma MCP no está conectado.

El PDF `IKIGAI NO KASHI(2).pdf` no está disponible entre los archivos accesibles de esta sesión. No se afirma haber leído las páginas solicitadas ni aplicar literalmente sus mapas o sus correcciones visuales. Se implementaron los requisitos UX que la usuaria transcribió: botones claros, página activa, inicio accesible y navegación simplificada.

Se conserva misión, visión y concepto heredados del prototipo. Su cotejo con el PDF y la explicación exacta del nombre quedan pendientes. Se retiraron los correos, teléfono, ubicación y horarios que estaban sin confirmar; Sobre nosotros indica esa falta de datos y no inventa canales.

Fuentes confirmadas por la usuaria: EDO, Satoshi, Amanojaku y MUSASHI. **Faltan los archivos** EDO.woff2, Satoshi.woff2, Amanojaku.woff2 y Musashi.woff2 (o sus originales OTF/TTF). No se descargaron fuentes comerciales de terceros. Las alternativas temporales son Darumadrop para EDO/Musashi, Nanum para Amanojaku e Inter para Satoshi. Están configuradas en `src/styles/global.css` mediante `--font-brand`, `--font-reading-title`, `--font-merch-title`, `--font-postres-title` y `--font-body`.

Se aplicaron las paletas proporcionadas: #000000, #780606, #CC0000, #FEF0D5, #FFFFFF y, en Postres, #FF4998, #633E33, #FFA247. Se conserva el rojo específico de Gorros observado en Figma. Donde el prototipo tenía texto blanco pequeño sobre rosa se usa negro para mejorar el contraste. No se certifica Pixel Perfect sin las fuentes y el PDF.

## Archivos

Creados: lectura.html, postres.html, gorros.html, sobre-nosotros.html, 404.html; src/pages/inicio.js, lectura.js, postres.js, gorros.js y sobre-nosotros.js; src/styles/global.css, inicio.css, lectura.css, postres.css, gorros.css, sobre-nosotros.css y error404.css; este informe y las capturas multipágina.

Modificados: index.html, app.js, vite.config.js, src/services/supabase.js, src/data/pages.js, tests/browser.js y documentación. El workflow existente sigue compilando y probando toda la aplicación y publica dist completo, incluidos los seis HTML.

## Pruebas

Se ejecutaron npm ci, npm test, npm run build, npm run test:browser en Vite y npm run test:production sobre dist. Las dos pruebas unitarias existentes pasaron y se verificó la presencia de los seis HTML en dist.

Recorridos reales en Edge para 320, 360, 375, 390, 393, 412, 430, 768, 820, 1024, 1280, 1366, 1440 y 1920 px:

- Portada → Lectura → Berserk → carrito (40 Bs).
- Menú → Postres → Mochis → fresa → carrito (50 Bs acumulados).
- Menú → Gorros → Urban Dusty Rose → información → compra (130 Bs acumulados).
- Incrementar y disminuir Berserk: 170 Bs y nuevamente 130 Bs; recargar conserva los productos.
- Datos obligatorios, confirmación local de prueba y registro por 130 Bs antes de vaciar el carrito.
- Menú → Sobre nosotros; cuatro destinos, página activa, cierre con Escape y clic fuera.
- Cada logo devuelve a la portada; recarga directa de los cuatro HTML interiores.
- Atrás y Adelante; ficha inexistente → 404; URL anidada inexistente → HTTP 404 → inicio.
- Capturas por apartado y ausencia de desbordamiento horizontal.
- Portada con JavaScript desactivado y módulos bloqueados: mantiene tres enlaces reales. Catálogo estático disponible sin JavaScript.
- Almacenamiento bloqueado: aviso controlado al guardar, sin pantalla vacía.

Resultados completos: pruebas/multipagina.json. Capturas: capturas/multipagina/. El registro de autenticación no se certifica: no hay configuración Supabase ni cuentas de prueba. Los pedidos siguen siendo una demostración, sin cobros ni servicio de entrega real.

## Publicación comprobada

La primera publicación multipágina, commit `7cbcf7ab11d5e0ff3e2bc2edbc8ecd10bb69c47b`, completó [GitHub Actions](https://github.com/xMurderessx/IKIGAI_NO_KASHI/actions/runs/49388460175) con éxito. Después se repitió todo el recorrido sobre https://xmurderessx.github.io/IKIGAI_NO_KASHI/ en los 14 tamaños: todos aprobados, incluidos los seis documentos, carrito de 130 Bs, regreso por logotipo, 404 anidado y portada sin JavaScript. Evidencia: [resultados públicos](pruebas/multipagina-publicada.json).

Durante la comprobación pública se detectó una medición prematura: tras un clic entre documentos, Playwright podía consultar las dimensiones del HTML antes de que llegara el CSS. La lectura inicial usaba el ancho original de las imágenes y se estabilizaba al terminar la descarga. Se añadió espera explícita de carga y comprobación de que el CSS se aplicó antes de medir. No se eliminó ni relajó la aserción de ausencia de desbordamiento.

Las cabeceras generales usan #780606 conforme a la paleta confirmada; Gorros conserva su tono específico observado en el prototipo. Los ajustes posteriores quedan en el historial normal de main, sin reescribir commits.

## Pendientes

Adjuntar el PDF y las cuatro fuentes; confirmar contacto/horarios/significado del nombre; contrastar el diseño 2.0 y el mapa; integrar y probar Auth, RLS, historial y pedidos reales en Supabase. No se generaron nuevas puntuaciones Lighthouse para esta revisión.
