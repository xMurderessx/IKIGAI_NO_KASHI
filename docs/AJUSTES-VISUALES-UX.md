# Ajustes visuales, botones y navegación

Revisión del 14 de diciembre de 2026. Se conservaron las seis páginas independientes, los 29 productos y sus precios e imágenes. No se cambió la base `/IKIGAI_NO_KASHI/` ni la autenticación global de GitHub.

## Referencias y comparación inicial

Al comenzar, la carpeta estaba limpia y `main`, `origin/main` y la versión desplegada correspondían a `063f16d5f5d83a85d21ac032b59684e097a6a44e`. Se consultaron `MULTIPAGINA.md`, `POSTRES-Y-GORROS.md`, las capturas originales y las de la implementación anterior. El prototipo permitió verificar Lectura, nodo 1:87, incluida la fila Postres / Mangas / Gorros.

No hay una integración MCP de Figma disponible en esta sesión. El archivo de diseño 3:1491 no permitió inspeccionar todas sus propiedades; se usaron el prototipo y las capturas como referencias. No se encontraron el adjunto `Prompt_Codex_Ikigai.txt` ni `IKIGAI NO KASHI(2).pdf` en los archivos accesibles. Se aplicaron las instrucciones completas del mensaje; no se afirma haber leído esos adjuntos ni se certifica una coincidencia píxel a píxel de propiedades no consultables.

La pantalla vacía no se reprodujo. La portada mantiene HTML estático, con tres enlaces reales, incluso sin JavaScript o con sus solicitudes bloqueadas.

## Correcciones

- Portada: «Lecturas», logotipo proporcionado, accesos de igual tamaño y espaciado adaptable; siguen apilados en horizontal y escritorio. Luna decorativa.
- Encabezados: componente compartido con laterales iguales y logo centrado. Postres conserva el orden específico de sus iconos; el orden del teclado coincide con el visual. Insignia compacta de unidades.
- Menú: cuatro destinos reales, sección activa, panel máximo de 420 px, cierre por X, exterior y Escape. Ciclo de foco explícito y retorno a la hamburguesa. Las entradas cerradas no reabren el panel al retroceder.
- Lectura: enlaces reales entre catálogos, autor y género sin apariencia de botón, búsqueda etiquetada, filtro combinado y limpieza independiente del carrito. Recomendado de escritorio limitado a 960 px y populares con botones alineados.
- Postres: búsqueda desplegable, cápsulas adaptables 2×2 o 3+1 en móvil, cuatro en escritorio; ilustraciones mayores dentro de los círculos. Los grupos conservan su URL al recargar y las bebidas ofrecen «Volver a Bebidas».
- Gorros: Información presenta la descripción; Comprar abre directamente cantidad y subtotal del producto correcto. El importe se mantiene unido, pero «Precio» puede pasar de línea a 320 px. Se conservó el rojo específico del apartado.
- Compra: selector editable con −/+, límite restante de 99 unidades, importe actualizado y errores locales. Aviso de producto añadido, sin abrir obligatoriamente el carrito. Protección contra doble toque y doble envío del pedido.
- Carrito: eliminación explícita, disminución desactivada a una unidad, persistencia entre HTML y regreso al último catálogo sin enfocar el buscador. Borrador del formulario y confirmación con identificador persistente en la sesión.
- Accesibilidad: superficies táctiles, foco visible, navegación por teclado, anuncios de estado, errores junto a campos, contraste oscuro sobre rosa y reducción de movimiento. Pie en dos columnas en tamaños pequeños.

## Comprobaciones en navegador

Las pruebas están en `tests/browser.js` y `tests/ux-flows.js`. Se ejecutan con Edge en Windows y Chromium en GitHub Actions. Los resultados locales se generan en `test-results/multipagina/`; las capturas seleccionadas se conservan en [capturas/ajustes-ux](capturas/ajustes-ux/).

| Control | Acción esperada | Resultado comprobado |
|---|---|---|
| Portada sin JavaScript | Mostrar tres enlaces y entrar a Postres | Correcto; también con solicitudes JS bloqueadas |
| Logo y encabezado | Centro de pantalla; orden visual y de teclado por sección | Correcto en los 14 tamaños |
| Menú | Cuatro enlaces; cerrar sin reiniciar; foco contenido | Correcto con clic, Escape, fila activa y Tab/Shift+Tab |
| Buscar + Géneros | Miura y Fantasía encuentran Berserk | Correcto; búsqueda, desplazamiento y foco se conservan al cerrar |
| Fichas | Abrir sin añadir; regresar al control original | Correcto |
| Grupos de postres | 6 mochis y 4 variantes de los otros grupos | Correcto; recarga y URL conservan el grupo |
| Bebidas | Abrir cuatro grupos y regresar a Bebidas | Correcto; no se inventan productos ni precios |
| Ofertas | Identificar oferta; informar que no se envió consulta | Correcto; selección conservada al recargar |
| Información de gorro | Mostrar descripción sin cantidad ni cambio de carrito | Correcto |
| Comprar gorro | Abrir selector directo de la misma gorra | Correcto; dos unidades de Urban Dusty Rose muestran 160 Bs |
| Cantidad inválida | Rechazar 0, negativos, decimales y 100 | Correcto; error junto a la selección |
| Doble toque al añadir | Guardar una vez | Correcto; una unidad guardada |
| Carrito compartido | Berserk + mochi fresa + Urban Dusty Rose | 3 unidades, 130 Bs; 170 Bs con dos Berserk; vuelve a 130 Bs |
| Eliminar y disminuir | A una unidad, impedir eliminación con − | Correcto; Eliminar vacía explícitamente |
| Formulario | Errores locales y un pedido por doble envío | Correcto; pedido de prueba local, sin cobro |
| Persistencia | Recargar páginas y carrito | Correcto |
| Almacenamiento bloqueado | Conservar selección y explicar cómo reintentar | Correcto; sin vaciar la página |
| Pie | Terms/Privacy y cierre con retorno de foco | Correcto |
| Cuenta no disponible | Informar brevemente y permitir seguir comprando | Correcto; no se simula una cuenta real |
| URL válida directa | Recargar los cuatro HTML interiores | Correcto |
| URL anidada inválida | HTTP 404 y regreso por enlace absoluto a portada | Correcto |
| Responsive | Sin desbordamiento; horizontal y zoom | Correcto en los tamaños indicados abajo; horizontal y zoom CSS 125 % en 390 y 1440 |

Tamaños: 320×568, 360×800, 375×667, 390×844, 393×852, 412×915, 430×932, 768×1024, 820×1180, 1024×1366, 1280×720, 1366×768, 1440×900 y 1920×1080. Estas son pruebas de navegador con viewport emulado, no pruebas físicas en cada modelo de teléfono. El zoom CSS complementa la revisión; no equivale a certificar todos los niveles de zoom del navegador.

## Archivos

Creados: `src/components/header.js`, `src/utils/catalog-context.js`, `tests/ux-flows.js`, este informe y las capturas de `docs/capturas/ajustes-ux/`.

Modificados: `app.js`, `index.html`, `lectura.html`, `postres.html`, `sobre-nosotros.html`, `src/components/catalog.js`, `src/components/extras.js`, `src/styles/global.css`, `src/styles/inicio.css`, `tests/browser.js`, `vite.config.js` y `README.md`. `gorros.html` y `404.html` conservan sus archivos y reciben los estilos compartidos; no se duplicaron páginas. El workflow existente sigue compilando, probando y publicando los seis HTML.

## Límites y pendientes

Lighthouse sobre la portada compilada, servida localmente, obtuvo los siguientes resultados reales (no son mediciones de todos los catálogos ni de la red pública):

| Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
|---|---:|---:|---:|---:|---|---|
| Móvil | 100 | 100 | 100 | 100 | 1,1 s | 0,003 |
| Escritorio | 100 | 100 | 100 | 100 | 0,3 s | 0,001 |

El resumen exportado se conserva en [lighthouse-portada.json](capturas/ajustes-ux/lighthouse-portada.json). Una puntuación de accesibilidad de 100 no equivale a certificar por sí sola toda WCAG.

- Faltan los archivos autorizados de **EDO, Amanojaku, MUSASHI y Satoshi**. Pueden entregarse como `.woff2`, `.woff`, `.otf` o `.ttf` con licencia de uso web. Las variables `--font-brand`, `--font-reading-title`, `--font-merch-title`, `--font-postres-title` y `--font-body` en `src/styles/global.css` mantienen las alternativas temporales; no se presenta Nanum como la tipografía definitiva de todos los apartados.
- Supabase no está configurado. No se certificaron registro, login, recuperación, edición de perfil ni historial remoto. Se conserva la integración existente y las instrucciones de conexión del README. No se modificaron bases de datos.
- No hay pasarela ni canal de atención confirmado: los pedidos son locales de demostración; promociones y combos no envían solicitudes ni inventan importes. No se agregaron teléfonos, redes, horarios ni direcciones.
- La historia, misión y visión conservan los textos recuperados anteriormente; no se completaron datos nuevos a partir de un PDF inaccesible.

## Repetir las pruebas y publicar

`npm ci`, `npm test`, `npm run build`, `npm run test:browser` con Vite en 5173, y `npm run test:production`. En PowerShell puede ser necesario `npm.cmd`. La compilación contiene `index.html`, `lectura.html`, `postres.html`, `gorros.html`, `sobre-nosotros.html` y `404.html`. El workflow `.github/workflows/pages.yml` prueba producción antes de desplegar; no se usa force push ni se modifican credenciales globales.

Para repetir únicamente móvil y PC contra la web publicada, configurar `TEST_WIDTHS=390,1440` y `TEST_URL=https://xmurderessx.github.io/IKIGAI_NO_KASHI/` antes de ejecutar `npm run test:browser`. Sin esas variables se conserva la matriz completa local.

## Capturas finales

| Pantalla | Celular 390 px | PC 1440 px |
|---|---|---|
| Portada | [Ver](capturas/ajustes-ux/inicio-390.png) | [Ver](capturas/ajustes-ux/inicio-1440.png) |
| Lectura | [Ver](capturas/ajustes-ux/lectura-390.png) | [Ver](capturas/ajustes-ux/lectura-1440.png) |
| Postres | [Ver](capturas/ajustes-ux/postres-390.png) | [Ver](capturas/ajustes-ux/postres-1440.png) |
| Gorros | [Ver](capturas/ajustes-ux/gorros-390.png) | [Ver](capturas/ajustes-ux/gorros-1440.png) |
| Sobre nosotros | [Ver](capturas/ajustes-ux/sobre-nosotros-390.png) | [Ver](capturas/ajustes-ux/sobre-nosotros-1440.png) |
| Menú | [Ver](capturas/ajustes-ux/menu-390.png) | [Ver](capturas/ajustes-ux/menu-1440.png) |
| Información de gorra | [Ver](capturas/ajustes-ux/gorro-informacion-390.png) | [Ver](capturas/ajustes-ux/gorro-informacion-1440.png) |
| Comprar gorra | [Ver](capturas/ajustes-ux/gorro-comprar-390.png) | [Ver](capturas/ajustes-ux/gorro-comprar-1440.png) |
| Carrito | [Ver](capturas/ajustes-ux/carrito-390.png) | [Ver](capturas/ajustes-ux/carrito-1440.png) |
| Confirmación | [Ver](capturas/ajustes-ux/confirmacion-390.png) | [Ver](capturas/ajustes-ux/confirmacion-1440.png) |
| Error 404 | [Ver](capturas/ajustes-ux/404-390.png) | [Ver](capturas/ajustes-ux/404-1440.png) |
