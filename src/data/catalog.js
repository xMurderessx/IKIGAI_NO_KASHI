import { extras } from './extras.js';
export const mangas=[
 ['El chico que me gusta no es un chico','Sumiko Arai','Romance · Música',30,'Aya se enamora de quien atiende una tienda de discos, sin saber que es su compañera de clase Mitsuki.'],
 ['One Piece','Eiichiro Oda','Comedia · Aventura · Ciencia ficción',30,'Monkey D. Luffy emprende un viaje por los mares para encontrar el legendario tesoro One Piece y convertirse en el rey de los piratas.'],
 ['Berserk','Kentaro Miura','Aventura · Fantasía',40,'Guts, un espadachín solitario, atraviesa un mundo de fantasía oscura marcado por la traición.'],
 ['Chainsaw Man','Tatsuki Fujimoto','Acción · Comedia · Fantasía',30,'Denji y su compañero Pochita cazan demonios para pagar una deuda que parece interminable.']
]
// Los cuatro índices iniciales se conservan para no perder los carritos existentes.
export const books=[...mangas,...extras.map(p=>[p.name,'',p.category==='gorros'?p.variant:p.group,p.price,p.description||p.name])];
