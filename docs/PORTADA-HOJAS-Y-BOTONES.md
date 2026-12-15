# Portada: movimiento independiente y botones de cápsula

## Implementación

Se mantiene la portada original `index.html`, las seis páginas y los 29 productos. No se añadió una página de demostración. El logo, el eslogan, las tipografías configuradas, las URLs de los tres apartados, el tema y la animación de carga conservan sus recursos y servicios.

Ocho hojas decorativas están construidas en el HTML con una ilustración SVG original de 2.616 bytes. Vite incorpora el SVG en el HTML de producción: no necesitan esperar otra descarga. `hojas.css` anima las hojas con `translate3d`, rotaciones X/Y/Z, perspectiva, curvatura visual y fases negativas. Los recorridos duran entre 11 y 18 segundos; la flexión usa tiempos de 9 a 18 segundos. Varias hojas suben y otras bajan. Dos parejas desfasadas medio ciclo mantienen presencia a los lados; las restantes tienen otros tiempos, profundidades y trayectorias. La zona central se reserva para la marca y los accesos.

La capa CSS arranca desde el primer dibujo de los estilos, sin esperar JavaScript, el evento `load`, una interacción o el MP4. Cuando el video reproduce, la capa se atenúa para conservar su estética. Si autoplay es rechazado, falta el archivo, hay ahorro de datos o el video tarda en cargar, las hojas CSS continúan sobre negro. No se coloca detrás una fotografía con hojas inmóviles para simular movimiento. Un monitor detecta si el reloj del video se congela y retira ese MP4, manteniendo la animación CSS.

`hojas.js` solo pausa la pestaña oculta y reanuda sus animaciones sin reiniciar sus relojes. El regreso con Atrás y el cambio de orientación no necesitan pulsar un control. La preferencia válida de movimiento reducido, tanto del dispositivo como la elegida previamente en la tienda, se respeta y muestra el póster estático. Un valor antiguo inválido no desactiva las animaciones.

En la portada solo hay cuatro controles: modo claro/oscuro y enlaces Lecturas, Postres y Gorros. Se retiró el acceso adicional a preferencias de movimiento de esta pantalla; las preferencias siguen disponibles dentro de la tienda. No hay Play, pausa, viento, mensajes para activar hojas ni controles de video.

## Botones y composición

- Cápsulas con `border-radius:9999px`, borde blanco declarado de 1,5 px, negro semitransparente y texto blanco.
- Móvil: hasta 340 px de ancho, 54–56 px de altura y 16–18 px entre enlaces. En 320 px quedan 20 px laterales; el ancho máximo conserva más aire en celulares grandes.
- Escritorio: 420 × 68 px, con 24 px entre botones.
- Hover de mouse: burdeos, escala 1,04 y resplandor rojo discreto; pulsación: rojo y escala 0,97. Transición de 250 ms y foco de teclado visible.
- En movimiento reducido se conserva la respuesta de color sin animar transformaciones.
- En celular horizontal se utiliza una cuadrícula con marca a la izquierda y los tres accesos verticales a la derecha. En vertical y PC se mantiene la composición apilada y centrada.

Solo el decorado que atraviesa los bordes se recorta; no se utiliza `overflow-x:hidden` sobre el documento para disimular errores de ancho.

## Pruebas comprobadas localmente

| Recorrido o condición | Resultado |
|---|---|
| 320×568, 360×800, 390×844, 430×932, 768×1024, 1366×768, 1440×900 y 1920×1080 | Sin desbordamiento horizontal ni botones recortados; dimensiones iguales y extremos ovalados |
| 844×390 y 720×450 | Composición horizontal adaptada y navegación aprobadas |
| Tres accesos y logo interior | Cada enlace abre su HTML y el logo vuelve a la portada |
| Hover/pulsación | Colores burdeos/rojo y escalas 1,04/0,97 comprobados en navegador |
| MP4 bloqueado durante toda la observación | Más de 64 segundos reales en móvil y PC; las ocho hojas siguen moviéndose y completan varias vueltas |
| Autoplay bloqueado y MP4 lento | Hojas CSS en ejecución sin tocar la página |
| JavaScript desactivado | Las hojas siguen moviéndose mediante CSS y permanecen los tres enlaces HTML |
| Preferencia antigua inválida | Movimiento completo; sin depender de un control antiguo |
| Decodificador congelado de forma controlada | El monitor retira el video y mantiene las hojas CSS |
| Movimiento reducido del dispositivo | Sin animaciones de hojas; póster estático |
| Pestaña oculta, orientación y Atrás | Pausa/reanudación y movimiento al regresar aprobados |
| MP4 permitido | Más de 64 segundos reales por formato y cinco ciclos; autoplay sin controles visibles |
| Regresión de tienda | Navegación, búsqueda, filtros, carrito de 130/170 Bs y pedido invitado de prueba aprobados a 390/1440 px |
| HTTP sin Vite y apertura directa | Cuatro casos móvil/PC aprobados, conservando tema, navegación y carrito |
| Pruebas unitarias/SQL y compilación | Cinco pruebas aprobadas y seis HTML generados |
| Logo de carga | Decodifica, no intercepta enlaces y desaparece con salida de seguridad; respeta movimiento reducido |

Las pruebas Windows utilizan Edge en modo headless con decodificación por software, según la limitación gráfica documentada en la revisión anterior. No se presentan como pruebas en teléfonos físicos. CI ejecuta Chromium en Linux, con la matriz completa de navegación y las pruebas prolongadas antes de desplegar.

Las observaciones largas no adelantan el reloj de las animaciones ni `currentTime`. Cada dos segundos revisan las ocho transformaciones, su estado y sus vueltas. Durante esas pruebas se bloquea deliberadamente **todo** MP4. Las grabaciones de pantalla se analizan después: los clips de 16 segundos muestran cambios visibles entre todas las muestras de un segundo.

Lighthouse 13.8 sobre la compilación local final: **100 en rendimiento, accesibilidad, buenas prácticas y SEO**, tanto en móvil como en PC. LCP móvil 1,5 s / PC 0,4 s; CLS 0,003 / 0 y TBT 0 ms. Son mediciones de laboratorio con Edge y decodificación por software, no puntuaciones del servidor público ni pruebas en teléfonos físicos. Se conservan las oportunidades pendientes relativas al peso del MP4 de escritorio y solicitudes de renderizado en [el informe medido](pruebas/portada-hojas/lighthouse.json).

## Evidencia y repetición

- [Interfaz, tamaños y escenarios](pruebas/portada-hojas/interfaz.json).
- [64 segundos con MP4 bloqueado](pruebas/portada-hojas/continuidad-sin-mp4.json).
- [64 segundos con MP4 permitido](pruebas/portada-hojas/video-normal.json).
- [Grabación móvil sin MP4](videos/portada-hojas/inicio-390.mp4) y [grabación PC sin MP4](videos/portada-hojas/inicio-1440.mp4).
- [Capturas móvil/PC y horizontal, claro/oscuro](capturas/portada-hojas/).

Ejecutar `npm test`, `npm run build`, `npm run test:production`, `npm run test:static`, `npm run test:video` y `npm run test:entrance`. Los dos últimos inician preview automáticamente y aceptan `TEST_URL` para comprobar la URL pública. `npm run test:entrance` incluye la observación de 64 segundos por tamaño con MP4 bloqueado. `npm run audit` mide preview en el puerto 4173; sus resultados se conservan por separado.

## Archivos

Nuevos: `src/pages/inicio/hojas.css`, `hojas.svg`, `hojas.js`; `tests/entrance-ui.js`, `entrance-continuous.js`; `scripts/test-entrance.js`; esta guía y sus evidencias.

Modificados: `index.html`, CSS y entrada JS de Inicio, servicio de reproducción, regla de hover de la portada en `src/styles/motion.css`, runtime generado `public/runtime/inicio.js`, pruebas de navegación/preferencias, conversor de evidencia, scripts de npm y workflow de Pages. Las cuentas, productos, precios, imágenes comerciales y carrito no se reescribieron.
