// Nombres, precios e imágenes contrastados con el prototipo público de Figma.
export const hats=[
 {name:'Gorra Clásica Heavy Duty',variant:'Tono Miel / Camel',price:100,image:'clasica-camel',description:'Gorra robusta de estilo industrial clásico con visera curva y estructura de 5 paneles. Diseñada en un atractivo tono café miel con un bordado frontal retro. Ideal para un look urbano con actitud o para actividades al aire libre.'},
 {name:'Gorra “Urban Dusty Rose”',variant:'Casual',price:80,image:'urban-rose',description:'Gorra en tono rosa desempolvado / terracota con parche rectangular central. Aporta un toque moderno y relajado a cualquier outfit casual. Su tonalidad neutra y suave la hace muy fácil de combinar.'},
 {name:'Gorra Bicolor Industrial',variant:'Gris & Negro',price:100,image:'bicolor-industrial',description:'Gorra bicolor con copa gris, visera negra y bordado frontal amarillo. La fotografía muestra el modelo y su combinación de colores.'},
 {name:'Gorra Outdoor Turquesa',variant:'Con cordón y parche',price:90,image:'outdoor-turquesa',description:'Gorra turquesa de visera curva, con cordón decorativo y parche rectangular en el frente.'},
 {name:'Gorra Trucker de Malla',variant:'Con parche redondo',price:100,image:'trucker-malla',description:'Gorra clara de visera curva, paneles de malla y parche frontal redondo.'},
 {name:'Gorra Bicolor Textura',variant:'Lana gris y negro',price:90,image:'bicolor-lana',description:'Gorra de tonos grises, con panel frontal texturizado, visera negra y bordado blanco.'},
 {name:'Gorra Trucker Beis',variant:'Con diseño de líneas',price:90,image:'trucker-lineas',description:'Gorra beis de visera curva con un motivo geométrico de líneas en el frente.'},
];
export const desserts=[
 ['Mochi de fresa','mochis',10,'mochi-fresa'],['Mochi de oreo','mochis',10,'mochi-oreo'],
 ['Mochi de durazno','mochis',10,'mochi-durazno'],['Mochi de mora','mochis',10,'mochi-mora'],
 ['Mochi de chocolate','mochis',10,'mochi-chocolate'],['Mochi de maracuyá','mochis',10,'mochi-maracuya'],
 ['Taiyaki de chocolate','taiyaki',5,'taiyaki-chocolate'],['Taiyaki de dulce de leche','taiyaki',5,'taiyaki-dulce-leche'],
 // Sin fotografía verificable de esta variante: se muestra un estado pendiente, nunca otra comida.
 ['Taiyaki de matcha','taiyaki',5,'taiyaki'],['Taiyaki anko','taiyaki',5,'taiyaki-anko'],
 ['Dorayaki anko','dorayaki',12,'dorayaki-anko'],['Dorayaki con chocolate','dorayaki',12,'dorayaki-chocolate'],
 ['Dorayaki con crema de pistacho','dorayaki',12,'dorayaki-pistacho'],['Dorayaki de frutas','dorayaki',12,'dorayaki-frutas'],
 ['Dango mitarashi','dango',15,'dango-mitarashi'],['Dango hanami','dango',15,'dango-hanami'],
 ['Dango anko','dango',15,'dango-anko'],['Dango kusa','dango',15,'dango-kusa'],
].map(([name,group,price,image])=>({name,group,price,image}));
export const dessertGroups=[
 {id:'mochis',name:'Mochis',image:'categoria-mochis'},{id:'taiyaki',name:'Taiyaki',image:'categoria-taiyaki'},
 {id:'dorayaki',name:'Dorayaki',image:'categoria-dorayaki'},{id:'dango',name:'Dango',image:'categoria-dango'},
];
export const drinkGroups=[
 {id:'cafes',name:'Cafés',image:'cafe-foto'},{id:'tes',name:'Tés',image:'te-foto'},
 {id:'jugos',name:'Jugos de frutas',image:'jugo-foto'},{id:'frappes',name:'Frappés fríos',image:'frappe-foto'},
];
export const promotions=[
 {name:'Dulce cumpleaños',description:'Celebra tu día al estilo Ikigai. Recibe un beneficio especial en tu cumpleaños para disfrutar de un postre delicioso y crear recuerdos inolvidables.'},
 {name:'Temporada japonesa',description:'Descubre una selección especial de dulces japoneses, como mochis, y taiyakis. Durante la temporada promocional podrás encontrar descuentos y sabores especiales inspirados en Japón.'},
 {name:'Manga de la semana',description:'Cada semana destacamos un manga y un postre recomendado para acompañarlo. Compra el postre participante y obtén un descuento especial en el manga seleccionado.'},
 {name:'Fan del mes',description:'Comparte una foto de tu compra de Ikigai no Kashi en redes sociales y participa en el sorteo mensual de un combo especial. Una oportunidad para mostrar tu estilo y celebrar tu pasión por los dulces y el manga.'},
];
export const combos=[
 {name:'Combo kawai',description:'Una combinación adorable de dos cupcakes decorados y dos galletas dulces. Perfecta para disfrutar una tarde de antojos con amigos.'},
 {name:'Combo otaku',description:'Incluye un cupcake temático, dos galletas y una bebida refrescante. El combo perfecto para acompañar tu manga favorito o maratón de anime.'},
 {name:'Combo mochi',description:'Disfruta cuatro deliciosos mochis de diferentes sabores acompañados de un té japonés. Una experiencia inspirada en la repostería tradicional japonesa.'},
 {name:'Combo senpai',description:'Disfruta de un pastel individual acompañado de una bebida a elección. El momento perfecto para relajarte, leer tu manga favorito y darte un gusto dulce.'},
];
export const extras=[...hats.map(p=>({...p,category:'gorros',group:'gorros'})),...desserts.map(p=>({...p,category:'postres'}))];
export const extraIndex=p=>4+extras.indexOf(p);
