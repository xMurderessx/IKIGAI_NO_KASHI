import { hats, extras, dessertGroups, drinkGroups, promotions, combos } from '../data/extras.js';
import { normalize } from '../utils/cart.js';
import {photoCredits,drinkPhotos} from '../data/photo-credits.js';
export const extraImage=(p,images={})=>images[`${p.category==='gorros'?'gorros':'postres'}/${p.image}.webp`]||`./img/${p.category==='gorros'?'gorros':'postres'}/${p.image}.webp`;
export const photoCredit=p=>{const c=photoCredits[p.image];return c?`<small class="photo-credit">Fotografía de referencia: <a href="${c.source}" target="_blank" rel="noopener noreferrer">${c.author}</a> · ${c.licenseURL?`<a href="${c.licenseURL}" target="_blank" rel="noopener noreferrer">${c.license}</a>`:c.license}. Redimensionada a WebP.</small>`:''};
export const extraCover=(p,images)=>p.name==='Taiyaki de matcha'?'<div class="photo-pending" role="img" aria-label="Fotografía de Taiyaki de matcha no disponible">Fotografía no disponible</div>':`<img src="${extraImage(p,images)}" alt="${p.name}" width="300" height="300" loading="lazy" class="shop-image">${photoCredit(p)}`;
const groupImage=(g,images)=>{const photo={...g,category:'postres'},responsive=g.image.startsWith('categoria-');return `<img src="${extraImage(responsive?{...photo,image:g.image+'-240'}:photo,images)}" ${responsive?`srcset="${extraImage({...photo,image:g.image+'-240'},images)} 240w, ${extraImage({...photo,image:g.image+'-480'},images)} 480w, ${extraImage(photo,images)} 720w" sizes="(min-width:768px) 240px, 44vw"`:''} alt="Fotografía de ${g.name}" width="300" height="300" loading="lazy" class="shop-image">`};
function productCard(p,images){const index=4+extras.indexOf(p);
 if(p.category==='gorros')return `<article class="hat-card"><div class="hat-photo">${extraCover(p,images)}</div><div class="hat-info"><h3>${p.name}</h3><p>${p.variant}</p><p class="hat-price"><span>Precio: </span><strong>${p.price} Bs</strong></p><div class="hat-actions"><button onclick="detail(${index})" aria-label="Información ${p.name}">Información</button><button onclick="buy(${index})" aria-label="Comprar ${p.name}">Comprar</button></div></div></article>`;
 return `<article class="sweet-card">${extraCover(p,images)}<h3>${p.name}</h3><p>Precio: ${p.price} Bs</p><button onclick="buy(${index})" aria-label="Comprar ${p.name}">Comprar</button></article>`;
}
export function renderExtras({category,query='',section='catalogo',extraImages:images={}}){
 const q=normalize(query.trim());
 if(category===2){const items=extras.filter(p=>p.category==='gorros'&&normalize(p.name+' '+p.variant+' gorros gorras').includes(q));return {count:items.length,html:'<h2 class="sr-only">Gorros</h2><div class="hats-grid">'+(items.map(p=>productCard(p,images)).join('')||'<p class="notice">Sin coincidencias</p>')+'</div>'}}
 const tabs=`<nav class="dessert-tabs" aria-label="Secciones de postres">${[['catalogo','Catálogo de postres'],['bebidas','Bebidas'],['promociones','Promociones'],['combos','Combos']].map(([id,name])=>`<button onclick="openDesserts('${id}')" aria-pressed="${section===id||(id==='catalogo'&&dessertGroups.some(g=>g.id===section))||(id==='bebidas'&&drinkGroups.some(g=>g.id===section))}">${name}</button>`).join('')}</nav>`;
 if(q){
  const items=extras.filter(p=>p.category==='postres'&&normalize(p.name+' '+p.group+' postres').includes(q));
  const drinks=drinkGroups.filter(g=>normalize(g.name+' '+g.id+' bebidas').includes(q));
  const offers=[...promotions.map((p,i)=>({...p,i,kind:'promociones'})),...combos.map((p,i)=>({...p,i,kind:'combos'}))].filter(p=>normalize(p.name+' '+p.description+' '+p.kind).includes(q));
  const count=items.length+drinks.length+offers.length;
  return {count,html:tabs+'<h2 class="dessert-title">Resultados</h2><div class="sweets-grid">'+items.map(p=>productCard(p,images)).join('')+drinks.map(g=>`<article class="sweet-card">${groupImage(g,images)}<h3>${g.name}</h3><button onclick="openDesserts('${g.id}')">Ver ${g.name}</button></article>`).join('')+offers.map(p=>`<article class="offer-card"><h3>${p.name}</h3><p>${p.description}</p><button onclick="requestOffer('${p.kind}',${p.i})">Pedir ${p.name}</button></article>`).join('')+(count?'':'<div class="notice"><p>Sin coincidencias</p><button onclick="resetFilters()">Limpiar filtros</button></div>')+'</div>'};
 }
 if(section==='catalogo'||section==='bebidas'){
  const groups=section==='catalogo'?dessertGroups:drinkGroups;
  return {count:groups.length,html:tabs+`<h2 class="dessert-title">${section==='catalogo'?'Postres japoneses':'Bebidas'}</h2><div class="dessert-groups">`+groups.map(g=>`<button class="dessert-group" aria-label="${g.name}" onclick="openDesserts('${g.id}')">${groupImage(g,images)}<span>${g.name}</span></button>`).join('')+'</div><details class="photo-sources"><summary>Créditos de fotografías</summary>'+groups.map(g=>'<p>'+g.name+': '+photoCredit(g)+'</p>').join('')+'</details>'};
 }
 if(section==='promociones'||section==='combos'){
  const list=section==='promociones'?promotions:combos;
  return {count:list.length,html:tabs+`<h2 class="dessert-title">${section==='promociones'?'Promociones':'Combos'}</h2><div class="offers-list">`+list.map((p,i)=>`<article class="offer-card"><h3>${p.name}</h3><p>${p.description}</p><button onclick="requestOffer('${section}',${i})" aria-label="Pedir ${p.name}">Pedir</button></article>`).join('')+'</div>'};
 }
 const group=[...dessertGroups,...drinkGroups].find(g=>g.id===section);
 const items=extras.filter(p=>p.category==='postres'&&p.group===section);
 const beverage=drinkPhotos[section]?{name:group.name,image:drinkPhotos[section],category:'postres'}:null;
 return {count:items.length,html:tabs+`<h2 class="dessert-title">${group?.name||'Postres'}</h2><button class="shop-back" onclick="openDesserts('${drinkGroups.includes(group)?'bebidas':'catalogo'}')">← Volver ${drinkGroups.includes(group)?'a Bebidas':'al catálogo'}</button>`+(beverage?`<figure class="beverage-photo">${extraCover(beverage,images)}<figcaption>Imagen de referencia de ${group.name.toLowerCase()}. Precios y disponibilidad por confirmar.</figcaption></figure>`:'')+'<div class="sweets-grid">'+(items.map(p=>productCard(p,images)).join('')||'<div class="notice"><p>La carta de bebidas todavía no tiene precios confirmados.</p><button onclick="info(3)">Contacto</button></div>')+'</div>'};
}
