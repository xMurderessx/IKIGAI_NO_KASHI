# Revisión Mobile First de IKIGAI NO KASHI

**Informe vigente:** [Corrección multipágina](docs/MULTIPAGINA.md). La revisión que sigue se conserva como historial; la portada y los catálogos ahora son archivos HTML independientes.

**Actualización posterior:** ya se incorporaron Postres y Gorros con recursos del prototipo público. Los estados vacíos y las limitaciones de acceso descritos más abajo corresponden a la primera revisión. Consulta [POSTRES-Y-GORROS.md](docs/POSTRES-Y-GORROS.md) para el estado actualizado. Las puntuaciones Lighthouse de este informe son históricas de la revisión anterior.

Fecha: 14 de diciembre de 2026. Se modificó el proyecto existente; se mantuvieron la tecnología HTML/CSS/JavaScript con Vite, logotipo, portadas, Nanum Brush Script y paleta crema, roja y burdeos.

## Diagnóstico reproducido

1. **Abrir index.html directamente en PC:** Edge bloqueó app.js con CORS al usar `file://`. El código fuente emplea módulos y necesita Vite o un servidor que publique su compilación. Se añadió una explicación visible para esa apertura y se preparó la compilación correcta para Pages. No se reproducía una pantalla en blanco al abrirlo mediante Vite.
2. **Controles pequeños:** a 320×568, perfil/carrito/menú medían 36×36 px; botones Ver, categorías y pie tenían alturas de 24–35 px. Se corrigieron a un mínimo de 44×44 px.
3. **Encabezado frágil:** el logo estaba posicionado de manera absoluta. Ahora cada elemento dispone de su espacio en Grid.
4. **Escritorio:** el contenedor tenía un límite de 1060 px, el recomendado llegaba a 430 px y no había distribución intermedia para tablet. Se amplió el contenido hasta 1200 px, con tarjetas acotadas y columnas progresivas 1/2/3. Se retiró el degradado heredado del recomendado y se mantuvieron los fondos originales planos.
5. **Rendimiento:** se cargaban portadas grandes y la fuente completa. Se añadieron tamaños adaptativos, prioridad de portada y WOFF2 latino con respaldo completo.
6. **Salto visual:** una medición de escritorio detectó CLS 0,203 porque el catálogo aparecía después del JavaScript. El componente compartido genera ahora el catálogo en el HTML inicial; la medición final dio CLS 0.
7. **Navegación:** los paneles no tenían rutas restaurables. Se añadieron hashes para productos, carrito, compra, perfil, información y pedidos de prueba; se comprobaron Atrás, Adelante y recarga.
8. **Búsqueda y compra:** faltaban limpieza explícita, restablecimiento de filtros, resumen por producto y acceso al historial local de prueba. Se incorporaron sin inventar productos nuevos.

## Cambios para celulares y PC

CSS Mobile First con Grid/Flexbox, controles táctiles, safe areas, unidades svh/dvh y panel desplazable con cierre accesible. El teléfono del formulario usa `type=tel`; la cantidad usa teclado numérico. No se oculta el desbordamiento horizontal para encubrir fallos.

Se conserva la proporción de las portadas. La fuente latina pesa 18.588 bytes frente al TTF original de 3.562.812 bytes; los otros glifos conservan su respaldo WOFF2. Se mantienen los originales TTF/PNG y los WebP completos sin pérdida. Las variantes de pantalla usan calidad 95; no se sustituyeron imágenes. El texto de las etiquetas de autor usa el color oscuro ya presente en la paleta para mejorar el contraste.

## Funciones comprobadas

- Categorías Mangas/Postres/Gorras; las dos últimas muestran un estado vacío porque no se recibieron productos originales.
- Los cuatro botones Ver abren el título e imagen correspondientes.
- Búsqueda dinámica por nombre, autor y género, sin distinguir mayúsculas/tildes; limpieza, estado sin resultados y combinación/restablecimiento de filtros.
- Cantidades, subtotales, total, contador, eliminación y persistencia del carrito.
- Caso solicitado: **2 Berserk de 40 Bs + 1 Chainsaw Man de 30 Bs = 110 Bs**. Disminuir Berserk dio 70 Bs; aumentarlo devolvió 110 Bs; eliminar Chainsaw dejó 80 Bs; eliminar Berserk dejó el carrito vacío.
- Compra local con datos de prueba, validación de obligatorios, borrador conservado al volver, método sin cobro, resumen, UUID y registro antes de limpiar el carrito.
- Historial local de demostración, menú, enlaces ABOUT/TERMS/PRIVACY/CONTACTO, Escape y regreso al inicio.
- Recarga de `#producto/1` y `#carrito`, Atrás/Adelante y estado de página no encontrada.

## Pruebas realizadas

Se ejecutaron Playwright/Edge headless contra desarrollo, la compilación con el prefijo real `/IKIGAI_NO_KASHI/` y finalmente contra **la página pública de GitHub Pages**. GitHub Actions también aprobó el recorrido en Linux/Chromium. Los recorridos 1–5 y 7–10 disponibles se aprobaron en:

| Celulares | Tablets | Computadoras |
| --- | --- | --- |
| 320×568 | 768×1024 | 1280×720 |
| 360×800 | 820×1180 | 1366×768 |
| 375×667 | 1024×1366 | 1440×900 |
| 390×844 | | 1920×1080 |
| 393×852 | | |
| 412×915 | | |
| 430×932 | | |

Se comprobaron anchos de página/panel, áreas táctiles, orientación horizontal en móviles, redimensionado de PC a móvil y regreso, navegación con teclado, errores JavaScript y respuestas HTTP. El recorrido final registró **cero errores**. Las capturas se generaron esperando la carga de la fuente.

`npm test`: dos pruebas aprobadas. `node --check app.js`: aprobado. `npm run build`: aprobado. La compilación se probó en Vite Preview, no abriendo los archivos fuente por doble clic.

El recorrido 6 (registro → login real → perfil → logout) **no está aprobado**: falta configurar Supabase. Se comprobó que la interfaz informa esa limitación sin aparentar una cuenta real. No se usaron mocks para afirmar autenticación real ni se realizaron cobros.

## Lighthouse real

Medición local sobre la compilación, Lighthouse 13.8.0 con Microsoft Edge. El script verifica que las configuraciones de móvil y escritorio son distintas y correctas.

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Móvil | 96 | 100 | 100 | 100 | 2,7 s | 0 |
| Escritorio | 100 | 100 | 100 | 100 | 0,5 s | 0 |

Son mediciones locales de laboratorio; no equivalen a resultados de usuarios reales ni a una auditoría exhaustiva manual de accesibilidad. Persisten oportunidades menores de compresión de imágenes y recursos que bloquean el renderizado. Las mediciones preliminares se usaron para detectar y corregir problemas; una ejecución inicialmente etiquetada como escritorio usó configuración móvil y se descartó como medición de PC.

Evidencias: [captura móvil publicada](docs/capturas/movil.png), [captura escritorio publicada](docs/capturas/escritorio.png), [recorridos locales](docs/pruebas/recorridos.json), [recorridos en la página pública](docs/pruebas/recorridos-publicados.json), [Lighthouse local](docs/pruebas/lighthouse.json). Los informes HTML completos y capturas de todos los tamaños están en `test-results/`, excluidos de Git.

## Archivos modificados o añadidos en esta revisión

- `index.html`, `style.css`, `app.js`: estructura, accesibilidad, distribución, navegación y lógica.
- `src/components/catalog.js`, `src/data/catalog.js`, `src/data/pages.js`: componente compartido y datos/textos heredados separados sin alterarlos.
- `font-latin.woff2`, `font.woff2`, `img/optimized/*-240.webp`, `*-480.webp`, `*-800.webp`: variantes optimizadas.
- `scripts/optimize-images.js`, `scripts/optimize-font.js`, `scripts/lighthouse.js`, `scripts/test-production.js`: optimización y validación reproducibles.
- `tests/browser.js`: recorridos en las 14 resoluciones.
- `package.json`, `package-lock.json`, `vite.config.js`: dependencias, comandos y ruta base.
- `.github/workflows/pages.yml`: prueba, compilación y despliegue automático en main, además de activación manual.
- `.gitignore`, `README.md`, `INFORME.md`, `docs/`: exclusiones, instrucciones y evidencias.

La integración preparada en `src/services/supabase.js`, las utilidades y la propuesta SQL existentes se revisaron y conservaron. No se ejecutó SQL ni se modificó una base remota.

## Referencias y límites

El [archivo de diseño](https://www.figma.com/design/PX2l7LKLMXDp09VLHr1XFm/IKIGAI-NO-KASHI---FINAL?node-id=0-1) respondió 403 de CloudFront también en Edge. Figma MCP no está conectado.

El [prototipo inicial 13:226](https://www.figma.com/proto/PX2l7LKLMXDp09VLHr1XFm/IKIGAI-NO-KASHI---FINAL?node-id=13-226&starting-point-node-id=13%3A226) sí permitió una **vista parcial** en el navegador: fondo negro, logotipo, lema «El rincón de Tokio» y botones Lecturas/Postres/Gorros. Se guardó [esta evidencia](docs/capturas/figma-inicial-parcial.png). Al intentar navegar, la pantalla quedó negra y la solicitud `/api/files/.../prototype/view` respondió 401. No fue posible revisar todas las conexiones ni extraer capas, estilos o recursos originales.

Esta vista inicial difiere del catálogo claro heredado. No se implementó esa pantalla de bienvenida ni su tema oscuro en esta revisión. Tampoco se certifica Pixel Perfect ni se afirma haber inventariado el prototipo completo. Las capturas de la aplicación se revisaron contra el código existente; no hubo una comparación completa con todas las pantallas originales de Figma.

Pendientes: acceso a Figma; productos originales de Postres/Gorras/accesorios y stock confirmado; Supabase real, Auth/correos/RLS con dos usuarios e historial privado; conexión de compra con la función SQL; pasarela real, comentarios/valoraciones y páginas independientes según el prototipo. Las ventanas heredadas se mantienen hasta disponer de esa referencia. No se probaron dispositivos físicos, Safari/iOS ni concurrencia exhaustiva entre pestañas.

## GitHub y despliegue

Destino único autorizado: [xMurderessx/IKIGAI_NO_KASHI](https://github.com/xMurderessx/IKIGAI_NO_KASHI), rama `main`. Se comprobó mediante la API que el repositorio estaba vacío; no había historial remoto que sobrescribir. Se preparó configuración Git local para xMurderessx sin cambiar la configuración global. No se utilizó VaditKiller.

**Página publicada y comprobada:** https://xmurderessx.github.io/IKIGAI_NO_KASHI/.

Se verificó mediante la API la sesión de xMurderessx y sus permisos de escritura/administración. GitHub Pages quedó configurado para Actions. El commit de implementación es `a79afe4f3616b38dc484fa6600698d120e7d7de0`, creado con el mensaje solicitado. [Su ejecución remota](https://github.com/xMurderessx/IKIGAI_NO_KASHI/actions/runs/49368104130) aprobó npm ci, pruebas unitarias, build, recorridos en Linux/Chromium y publicación.

La URL pública respondió HTTP 200 y aprobó los recorridos en las 14 resoluciones, incluido el carrito de 110 Bs, recarga de rutas, formularios de prueba y navegación. El registro final del recorrido público contiene cero errores JavaScript/HTTP. No se considera aprobado ningún servicio real de autenticación o pago por estas pruebas.

El despliegue del commit `03975715d0ef262469dd4710fbfcf7ba88f1850f` también finalizó correctamente en [esta ejecución](https://github.com/xMurderessx/IKIGAI_NO_KASHI/actions/runs/49369024104). Se confirmó el mismo SHA en la API de despliegues y se repitió la apertura pública en 390×844 y 1440×900: HTTP 200 y ficha correcta de Berserk.

El último ajuste documental precisa el acceso parcial a Figma, sin cambiar ni volver a publicar la aplicación. Su identificador puede consultarse en [el historial de main](https://github.com/xMurderessx/IKIGAI_NO_KASHI/commits/main/). El estado de cada despliegue queda en [Actions](https://github.com/xMurderessx/IKIGAI_NO_KASHI/actions).

Instrucciones de ejecución, Supabase y publicación: [README.md](README.md).
