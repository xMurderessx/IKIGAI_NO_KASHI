import { mangas as books } from '../data/catalog.js';
import { renderExtras } from './extras.js';
import { normalize } from '../utils/cart.js';
export const dimensions=[[700,1000],[270,420],[1200,1600],[692,1024]];
const defaultImages=books.map((_,i)=>['webp','avif'].flatMap(format=>[240,480,800].map(w=>`./img/optimized/${i+1}-${w}.${format}`)));
export function cover(i,hero=false,images=defaultImages){
 const [small,medium,large]=images[i];const [width,height]=dimensions[i];
 const set=([s,m,l])=>`${s} 240w, ${m} ${Math.min(480,width)}w${width>480?', '+l+' '+Math.min(800,width)+'w':''}`;
 const sizes=hero?'(min-width:1100px) 408px, (min-width:640px) 38vw, 47vw':'(min-width:640px) 220px, 34vw';
 return `<picture class="cover-picture">${images[i].length>3?`<source type="image/avif" srcset="${set(images[i].slice(3))}" sizes="${sizes}">`:''}<img class="cover" src="${medium}" srcset="${set([small,medium,large])}" sizes="${sizes}" width="${width}" height="${height}" loading="${hero?'eager':'lazy'}" ${hero?'fetchpriority="high"':''} decoding="async" alt="Portada de ${books[i][0]}"></picture>`;
}
function card(i,hero,images){
 const [name,author,tags]=books[i];
 return `<article class="${hero?'hero':''}">${hero?'':cover(i,false,images)}<div class="info">
 ${hero?'<h2>RECOMENDADO</h2><p>'+name+'</p>':'<h3>'+name+'</h3>'}
 <div>${hero?'':'<em>Autor </em>'}<span class="tag">${author}</span></div>
 ${hero?'':'<em>Género　'+tags+'</em>'}
 <button class="red" onclick="detail(${i})" aria-label="Ver ${name}">Ver</button></div>${hero?cover(i,true,images):''}</article>`;
}
// El mismo componente genera HTML inicial en Vite y resultados interactivos en el navegador.
export function renderCatalog({category=1,query='',genre='',images=defaultImages,section='catalogo',extraImages}={}){
 if(category!==1)return renderExtras({category,query,section,extraImages});
 const q=normalize(query.trim()),featured=!q&&!genre;
 const results=books.map((_,i)=>i).filter(i=>(!featured||i)&&normalize(books[i].slice(0,3).join(' ')+' mangas lecturas lectura libros').includes(q)&&books[i][2].includes(genre));
 const genres=[...new Set(books.flatMap(b=>b[2].split(' · ')))];
 return {count:results.length+(featured?1:0),html:(featured?card(0,true,images):'')+`<div class="row"><h2>${featured?'Populares':'Resultados'}</h2><select aria-label="Géneros" onchange="setGenre(this.value)"><option value="">Todos los géneros</option>${genres.map(g=>'<option '+(genre===g?'selected':'')+'>'+g+'</option>').join('')}</select></div><div class="grid">${results.map(i=>card(i,false,images)).join('')||'<p class="notice">Sin coincidencias</p>'}</div>`+(q||genre?'<button class="filter-reset" onclick="resetFilters()">Limpiar filtros</button>':'')};
}
