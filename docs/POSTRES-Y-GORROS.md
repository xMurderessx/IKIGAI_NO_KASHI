# Postres y Gorros

Se recuperaron las pantallas visibles del prototipo público navegando desde el nodo 13:226. El error 401 de la solicitud de registro de vistas no impidió acceder a estas pantallas; se pudo avanzar esperando su carga y siguiendo los botones del lienzo.

Referencias comprobadas:

| Pantalla | Nodo Figma |
| --- | --- |
| Postres japoneses | 2:1047 |
| Mochis | 2:1161 |
| Taiyaki | 2:1211 |
| Dorayaki | 2:1087 |
| Dango | 2:1125 |
| Bebidas | 2:1440 |
| Promociones | 2:1404 |
| Combos | 2:1345 |
| Gorros | 1:15 |

Se descargaron las imágenes individuales que carga el prototipo, sin utilizar capturas completas como fondos ni reemplazarlas por imágenes de otras fuentes. Los PNG originales están en img/postres e img/gorros; las variantes WebP se utilizan en la página.

## Contenido

- Mochis: fresa, oreo, durazno, mora, chocolate y maracuyá. 10 Bs cada uno.
- Taiyaki: chocolate, dulce de leche, matcha y anko. 5 Bs cada uno.
- Dorayaki: anko, chocolate, crema de pistacho y frutas. 12 Bs cada uno.
- Dango: mitarashi, hanami, anko y kusa. 15 Bs cada uno.
- Siete gorras: Clásica Heavy Duty Camel (100 Bs), Urban Dusty Rose (80 Bs), Bicolor Industrial (100 Bs), Outdoor Turquesa (90 Bs), Trucker de Malla (100 Bs), Bicolor Textura (90 Bs) y Trucker Beis (90 Bs).
- Bebidas: las cuatro categorías originales Cafés, Tés, Jugos de frutas y Frappés fríos.
- Promociones y Combos: textos del prototipo y botones Pedir que conducen a la consulta de condiciones en Contacto.

Las fichas de productos y el carrito distinguen los 29 productos: cuatro mangas existentes y los 25 nuevos. Se conservan los cuatro índices iniciales del carrito para no perder selecciones previas. Hay búsqueda por categoría, cantidades, persistencia, subtotales y compra local de prueba. No se habilitaron cobros reales.

## Diseño y tipografía

Se respetan los fondos crema, círculos y tarjetas naranja, botones rosados y encabezados específicos visibles en el prototipo. Se mantienen la navegación común y el buscador de la aplicación existente. Los controles se amplían a 44 px para su uso táctil; en pantallas estrechas los botones de las gorras se apilan para evitar texto recortado. En PC hay columnas adaptables.

La usuaria indicó que la fuente de títulos podría ser Tamago Onsen, pendiente de confirmación, y autorizó una alternativa visual configurable. Se usa Darumadrop One con licencia OFL. Para cambiarla después de disponer del archivo confirmado:

```css
:root { --postres-title-font: 'Nombre de la fuente confirmada'; }
```

También debe declararse su @font-face. Nanum Brush Script se conserva; los textos sans serif utilizan Inter. No se certifica Pixel Perfect con una fuente todavía sin confirmar.

## Límites de los datos originales

El prototipo no muestra fotografía para Taiyaki de matcha y Dango hanami; se utiliza la ilustración original de su categoría. Algunas ventanas Información del prototipo repiten la descripción de la primera gorra o quedan vacías. La aplicación identifica cada gorra con su propio título, imagen, variante y precio; solo se transcribieron las descripciones completas que pudieron comprobarse.

No se encontraron precios ni fichas individuales conectadas para las bebidas, ni importes para promociones y combos. Se muestran las categorías y textos originales, con acceso a Contacto para consultar, sin inventar precios o descuentos.

## Verificación

Las pruebas automatizadas se ampliaron en tests/shop-flows.js: cuatro familias de postres, 18 fichas y siete gorras, búsqueda, enlaces, carrito mixto, persistencia, recarga de rutas, capturas y diseño en los 14 tamaños. El caso mixto comprueba dos mochis de fresa y una gorra Camel: 120 Bs.

La compilación y las pruebas en los 14 tamaños se aprobaron en Edge. Se verificaron las 25 fichas nuevas individualmente a 390 px, el carrito mixto de 120 Bs, su persistencia, la vuelta al catálogo y los botones completos con áreas táctiles de al menos 44 px. Se corrigieron la pérdida de la búsqueda al cerrar fichas, el nombre accesible duplicado de las categorías y los botones de gorras recortados en pantallas estrechas. También se verificó por separado la recarga de una solicitud de Combo y su regreso a Combos.

Evidencias: [resultados locales](pruebas/postres-gorros.json), [Postres móvil](capturas/postres-gorros/postres-movil.png), [Mochis móvil](capturas/postres-gorros/mochis-movil.png), [Gorros móvil](capturas/postres-gorros/gorros-movil.png), [Postres PC](capturas/postres-gorros/postres-escritorio.png), [Gorros PC](capturas/postres-gorros/gorros-escritorio.png). Referencias visuales: [Figma Postres](capturas/postres-gorros/figma-postres.png) y [Figma Gorros](capturas/postres-gorros/figma-gorros.png).

La publicación utiliza el mismo repositorio xMurderessx/IKIGAI_NO_KASHI y la misma URL de Pages. GitHub Actions vuelve a ejecutar las pruebas antes de desplegar. No se atribuyen a esta actualización las puntuaciones Lighthouse de la revisión anterior.
