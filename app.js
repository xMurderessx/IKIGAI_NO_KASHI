import { readContext, writeContext } from './src/utils/catalog-context.js';
import { initTheme } from './src/services/theme.js';
import { trapDialogFocus } from './src/components/dialog.js';
import {renderMenu} from './src/components/menu.js';
import {updateFooter} from './src/components/footer.js';
import { cover as productCover, renderCatalog } from './src/components/catalog.js';
import { sanitizeCart, normalize, totalCents } from './src/utils/cart.js';
import {supabase,authCallback} from './src/services/supabase.js';
import {createAccountUI} from './src/components/account.js';
import {initMotion,initLoadingLogo} from './src/services/motion.js';
import {createCartSync} from './src/services/cart-sync.js';
import { pages } from './src/data/pages.js';
import { books } from './src/data/catalog.js';
import { extras, promotions, combos } from './src/data/extras.js';
import { extraCover,extraImage } from './src/components/extras.js';
const shopFiles=import.meta.glob('./img/{gorros,postres}/*.webp',{eager:true,query:'?url',import:'default'});
const shopImages=Object.fromEntries(Object.entries(shopFiles).map(([file,url])=>[file.replace('./img/',''),url]));
const $=s=>document.querySelector(s)
const modal=$('dialog'), panel=$('#panel'), search=$('#search')||document.createElement('input')
const pageCategory=Number(document.body.dataset.catalog??1);
const isCatalog=document.body.hasAttribute('data-catalog');
const sectionFiles=['postres.html','lectura.html','gorros.html'];
const base=import.meta.env.BASE_URL;
const currentSection=new URLSearchParams(location.search).get('seccion')||'catalogo';
let category=pageCategory, genre='', section=currentSection
const savedContext=readContext('ikigai-context:'+location.pathname);
if(isCatalog&&savedContext?.section===section){search.value=savedContext.query||'';genre=savedContext.genre||'';}
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cover240=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-240.webp`, import.meta.url).href)
const cover480=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-480.webp`, import.meta.url).href)
const cover800=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-800.webp`, import.meta.url).href)
const avif240=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-240.avif`, import.meta.url).href);
const avif480=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-480.avif`, import.meta.url).href);
const avif800=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-800.avif`, import.meta.url).href);
const images=cover240.map((_,i)=>[cover240[i],cover480[i],cover800[i],avif240[i],avif480[i],avif800[i]]);
const cover=i=>productCover(i,false,images);
const accountUI=createAccountUI({show,panel,cover:i=>i<4?cover(i):extraCover(extras[i-4],shopImages),books,base});
function render(){
 if(!isCatalog)return;
 const result=renderCatalog({category,query:search.value,genre,images,section,extraImages:shopImages});
 document.body.dataset.category=['postres','mangas','gorros'][category];
 $('#clear-search').hidden=!search.value;
 $('#search-status').textContent=result.count+' productos encontrados';
 $('#catalog').innerHTML=result.html;
 rememberCatalog();
}
const categoryButtons=[...document.querySelectorAll('nav[aria-label="Categorías"] button')];
function selectCategory(i,nextSection='catalogo',push=true){
 if(!isCatalog||i!==pageCategory){location.assign(base+sectionFiles[i]+(i===0&&nextSection!=='catalogo'?'?seccion='+encodeURIComponent(nextSection):''));return;} 
 const changed=category!==i||section!==nextSection;
 category=i;section=nextSection;if(changed)genre=search.value='';
 categoryButtons.forEach((button,index)=>{button.classList.toggle('active',index===i);button.setAttribute('aria-pressed',String(index===i))});
 const target=location.pathname+(i===0&&section!=='catalogo'?'?seccion='+encodeURIComponent(section):'');
 if(push&&location.pathname+location.search+location.hash!==target)history.pushState(null,'',target);
 modal.close();render();
}
categoryButtons.forEach((button,i)=>button.onclick=()=>{genre=search.value='';selectCategory(i)});
function openDesserts(nextSection){selectCategory(0,nextSection)}
search.oninput=render
document.querySelector('.search-box')?.addEventListener('submit',event=>{event.preventDefault();render()});
if($('#clear-search'))$('#clear-search').onclick=()=>{search.value='';render();search.focus()}
function resetFilters(){search.value='';genre='';render()}
let returnContext=null, ownsPanelEntry=false, activePanelRoute='',closeTimer=null;
function rememberCatalog(){
 if(!isCatalog)return;
 const state={query:search.value,genre,section,scroll:window.scrollY,url:location.pathname+location.search};
 writeContext('ikigai-context:'+location.pathname,state);
 writeContext('ikigai-last-catalog',state);
}
window.addEventListener('pagehide',rememberCatalog);
function restoreFocus(context){
 if(!context)return;
 requestAnimationFrame(()=>{
  const candidate=context.element?.isConnected?context.element:context.label?document.querySelector(`[aria-label="${CSS.escape(context.label)}"]`):null;
  (candidate||document.querySelector('main'))?.focus({preventScroll:true});
  window.scrollTo({top:context.scroll,behavior:'instant'});
 });
}
function closeVisual(){
 clearTimeout(closeTimer);modal.classList.remove('menu-closing');
 const context=returnContext;
 modal.close();modal.classList.remove('menu-panel');$('#menu-toggle')?.setAttribute('aria-expanded','false');updateFooter();
 if($('#menu-toggle'))$('#menu-toggle').textContent='☰';
 returnContext=null;activePanelRoute='';restoreFocus(context);
}
function show(html,route='aviso'){
 clearTimeout(closeTimer);modal.classList.remove('menu-closing');
 const same=modal.open&&activePanelRoute===route;
 const oldScroll=modal.scrollTop, focusedLabel=document.activeElement?.getAttribute('aria-label');
 if(!modal.open){
  rememberCatalog();
  returnContext={element:document.activeElement,label:document.activeElement?.getAttribute('aria-label'),scroll:window.scrollY,url:location.pathname+location.search};
  ownsPanelEntry=location.hash!=='#'+route;
  if(ownsPanelEntry)history.pushState({ikigaiPanel:true},'','#'+route);
 }else if(location.hash!=='#'+route)history.replaceState({ikigaiPanel:true},'','#'+route);
 activePanelRoute=route;modal.classList.toggle('menu-panel',route==='menu');
 panel.innerHTML=html;const heading=panel.querySelector('h2');if(heading){heading.id='panel-title';heading.tabIndex=-1}
 if(!modal.open)modal.showModal();
 $('#menu-toggle')?.setAttribute('aria-expanded',String(route==='menu'));updateFooter();
 if($('#menu-toggle'))$('#menu-toggle').textContent=route==='menu'?'×':'☰';
 if(document.documentElement.dataset.motion!=='reduced'&&!same)panel.animate([{opacity:.8,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
 if(same){modal.scrollTop=oldScroll;panel.querySelector(`[aria-label="${CSS.escape(focusedLabel||'')}"]`)?.focus({preventScroll:true})}
 else{modal.scrollTop=0;heading?.focus({preventScroll:true})}
}
function closePanel(animate=true){
 if(modal.classList.contains('menu-closing'))return;
 if(animate!==false&&modal.classList.contains('menu-panel')&&document.documentElement.dataset.motion!=='reduced'){modal.classList.add('menu-closing');closeTimer=setTimeout(()=>{modal.classList.remove('menu-closing');closePanel(false)},200);return}
 const url=returnContext?.url||location.pathname+location.search;
 const back=ownsPanelEntry;ownsPanelEntry=false;
 // La entrada cerrada se neutraliza antes de volver; Atrás no resucita el panel.
 history.replaceState(null,'',url);if(back)history.back();else closeVisual();
}
$('#close').onclick=closePanel;
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
modal.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
trapDialogFocus(modal);
initTheme();
initMotion();initLoadingLogo();

function restoreRoute(){
 if(authCallback&&/[#?&](access_token|error_description|code)=/.test(location.href))return;
 if(location.hash==='#favoritos')return accountUI.favorites();
 if(location.hash==='#editar-perfil')return accountUI.profile();
 if(/^#galeria\/[0-3]$/.test(location.hash))return gallery(Number(location.hash.split('/')[1]));
 updateFooter();
 const route=location.hash.slice(1);if(!route||route==='main'||route==='contacto'){ownsPanelEntry=false;if(modal.open)closeVisual();if(isCatalog){const next=new URLSearchParams(location.search).get('seccion')||'catalogo';if(next!==section){section=next;genre=search.value='';render()}}return}
 if(/^(postres|mangas|gorros)(\/[-a-z]+)?$/.test(route)){const [name,child]=route.split('/');return selectCategory(['postres','mangas','gorros'].indexOf(name),child||'catalogo',false)}
 if(/^comprar\/\d+$/.test(route))return buy(Number(route.split('/')[1]));
 if(/^agregado\/\d+$/.test(route))return cart();
 if(/^producto\/\d+$/.test(route)){const i=Number(route.split('/')[1]);if(books[i])return detail(i)}
 if(/^info\/[0-3]$/.test(route))return info(Number(route.split('/')[1]));
 if(route==='carrito')return cart();if(route==='compra')return checkout();if(route==='menu')return menu();if(route==='perfil')return profile();if(route==='preferencias')return preferences();
 if(route==='historial')return historyOrders();
 if(['login','register','recover'].includes(route))return accountForm(route);
 if(route==='pedidos-prueba')return demoHistory();
 if(/^solicitud\/(combos|promociones)\/[0-3]$/.test(route)){const [,kind,index]=route.split('/');return requestOffer(kind,Number(index))}
 if(route==='confirmacion'){showConfirmation(readContext('ikigai-confirmation'));return}
 if(route==='password')return accountForm('password');
 location.replace(base+'404.html');
}
window.addEventListener('popstate',restoreRoute)
function productTarget(i,mode){
 if(!Number.isInteger(i)||!books[i]){location.assign(base+'404.html');return false}
 const target=i<4?1:extras[i-4].category==='gorros'?2:0;
 if(!isCatalog||pageCategory!==target){location.assign(base+sectionFiles[target]+'#'+mode+'/'+i);return false}
 return true;
}
let purchaseIndex=-1, adding=false;
function quantityMarkup(i){
 const available=Math.max(0,99-qty[i]);
 return `<div class="purchase-selection"><p>Precio unitario: ${books[i][3]} Bs</p><p class="availability">${available?'Disponible para pedido de prueba':'Límite de selección alcanzado'}</p><label for="quantity">Cantidad</label><div class="quantity-controls"><button type="button" onclick="stepQuantity(-1)" aria-label="Reducir cantidad">−</button><input id="quantity" type="number" inputmode="numeric" min="1" max="${available||1}" step="1" value="1" ${available?'':'disabled'}><button type="button" onclick="stepQuantity(1)" aria-label="Aumentar cantidad">+</button></div><p id="selection-subtotal" aria-live="polite"></p><p id="purchase-error" class="field-error" role="alert"></p><button id="add-product" onclick="addProduct(${i})" ${available?'':'disabled'}>Añadir al carrito</button></div>`;
}
function bindQuantity(i,focus=false){
 purchaseIndex=i;adding=false;$('#quantity').oninput=()=>updateSelection();updateSelection();
 if(focus)$('#add-product').focus({preventScroll:true});
}
function updateSelection(clear=true){
 const input=$('#quantity');if(!input)return;
 const i=purchaseIndex,n=Number(input.value),available=99-qty[i];input.setCustomValidity('');
 const valid=Number.isInteger(n)&&n>=1&&n<=available;
 $('#selection-subtotal').textContent=available<=0?'Ya tienes el límite de 99 unidades de este producto.':valid?`Subtotal: ${books[i][3]*n} Bs`:'Introduce una cantidad entera válida.';
 $('#add-product').textContent=valid?`Añadir al carrito · ${books[i][3]*n} Bs`:'Añadir al carrito';
 const controls=panel.querySelectorAll('.quantity-controls button');controls[0].disabled=!valid||n<=1;controls[1].disabled=!valid||n>=available;
 $('#add-product').disabled=available<=0||adding;
 if(clear)$('#purchase-error').textContent='';
}
function stepQuantity(delta){const input=$('#quantity');const n=Number(input.value)||1;input.value=Math.min(99-qty[purchaseIndex],Math.max(1,n+delta));updateSelection()}
function gallery(i){show('<h2>'+escapeHTML(books[i][0])+'</h2><div class="product-gallery">'+cover(i)+'</div><button onclick="detail('+i+')">Volver al producto</button>','galeria/'+i)}
function detail(i){
 if(!productTarget(i,'producto'))return;
 const [name,author,tags,price,summary]=books[i];
 const image=i<4?cover(i):extraCover(extras[i-4],shopImages);
 const hat=i>=4&&extras[i-4].category==='gorros';
 show(`<h2>${name}</h2>${image}${i<4?`<button onclick="gallery(${i})">Ampliar imagen</button>`:''}<button onclick="accountUIFavorite(${i})">Guardar / quitar de favoritos</button><p id="favorite-feedback" role="status"></p><p>${author?author+' · ':''}${tags}</p><p>Precio: ${price} Bs</p><h3>${i<4?'Sinopsis':'Descripción'}</h3><p>${summary}</p>${hat?`<button onclick="buy(${i})">Comprar este producto</button>`:quantityMarkup(i)}`,`producto/${i}`);
 if(!hat)bindQuantity(i);
}
function buy(i){
 if(!productTarget(i,'comprar'))return;
 const [name,,variant]=books[i];
 show(`<h2>Comprar ${name}</h2>${i<4?cover(i):extraCover(extras[i-4],shopImages)}<p>${variant}</p>${quantityMarkup(i)}`,`comprar/${i}`);bindQuantity(i,true);
}
function addProduct(i){
 const input=$('#quantity');if(!input||adding||purchaseIndex!==i)return;
 const n=Number(input.value);input.setCustomValidity('');
 if(!Number.isInteger(n)||n<1||n+qty[i]>99){$('#purchase-error').textContent=`Elige una cantidad entera entre 1 y ${Math.max(0,99-qty[i])}.`;input.setAttribute('aria-invalid','true');return}
 input.removeAttribute('aria-invalid');adding=true;$('#add-product').disabled=true;$('#add-product').textContent='Agregando…';
 const next=[...qty];next[i]+=n;
 if(!persistCart(next)){adding=false;updateSelection(false);return}
 qty=next;badge();try{localStorage.removeItem('ikigai-pending-order')}catch{}
 show(`<h2>Producto añadido</h2><p role="status" aria-live="polite">${books[i][0]} · ${n} ${n===1?'unidad':'unidades'} · ${books[i][3]*n} Bs</p><button onclick="cart()">Ver carrito</button><button onclick="goHome()">Seguir comprando</button>`,`agregado/${i}`);
}

let qty=books.map(()=>0)
try{qty=sanitizeCart(JSON.parse(localStorage.ikigai||'null'),books.length)}catch{}
let cartSyncMessage='';
const cartSync=createCartSync({getCart:()=>qty,applyCart:next=>{qty=next;try{localStorage.ikigai=JSON.stringify(qty)}catch{}badge();if(location.hash==='#carrito')cart()},onStatus:message=>{cartSyncMessage=message;const status=$('#cart-sync-status');if(status)status.textContent=message}});
// Inventario real pendiente; limite de demostracion: 99 unidades.
function persistCart(next){try{localStorage.ikigai=JSON.stringify(next);cartSync.changed(next);return true}catch{if($('#purchase-error'))$('#purchase-error').textContent='No se pudo guardar. Habilita el almacenamiento y vuelve a intentar; tu selección se conserva.';else show('<h2>No se pudo guardar</h2><p>Habilita el almacenamiento del navegador antes de continuar.</p>');return false}}
window.addEventListener('storage',e=>{if(e.key==='ikigai'||e.key===null){try{qty=sanitizeCart(JSON.parse(e.newValue),books.length);badge();if(location.hash==='#carrito')cart();if(location.hash==='#compra')checkout()}catch{}}})
function badge(){const count=qty.reduce((a,b)=>a+b,0);$('#count').textContent=count||'';$('header button[aria-label^="Carrito"]').setAttribute('aria-label',`Carrito${count?' ('+count+' '+(count===1?'producto':'productos')+')':''}`)}
const removingProducts=new Set();
async function change(i,n,remove=false){
 if(!Number.isInteger(i)||i<0||i>=books.length||!Number.isInteger(n))return
 if(remove){if(removingProducts.has(i))return;removingProducts.add(i);const row=panel.querySelector('[aria-label="Eliminar '+CSS.escape(books[i][0])+'"]')?.closest('.cart-item');if(row&&document.documentElement.dataset.motion!=='reduced')try{await row.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(8px)'}],{duration:160}).finished}catch{}removingProducts.delete(i)}
 const next=[...qty];next[i]=remove?0:Math.min(99,Math.max(1,next[i]+n))
 if(!persistCart(next))return
 qty=next
 try{localStorage.removeItem('ikigai-pending-order')}catch{}
 badge();cart()
}
function cart(){
 const total=totalCents(books.map(b=>b[3]),qty)/100
 show('<h2>Carrito de compras</h2>'+books.map((b,i)=>qty[i]?`<div class="cart-item"><div class="cart-thumb">${i<4?cover(i):b[0]==='Taiyaki de matcha'?'<span>Foto pendiente</span>':`<img src="${extraImage(extras[i-4],shopImages)}" alt="${escapeHTML(b[0])}" width="64" height="90">`}</div><h3>${b[0]}</h3><p>${b[3]} Bs × ${qty[i]} = ${b[3]*qty[i]} Bs</p><div class="quantity-controls"><button aria-label="Disminuir ${b[0]}" onclick="change(${i},-1)" ${qty[i]<=1?'disabled':''}>−</button><span aria-label="Cantidad">${qty[i]}</span><button aria-label="Aumentar ${b[0]}" onclick="change(${i},1)" ${qty[i]>=99?'disabled':''}>+</button><button aria-label="Eliminar ${b[0]}" onclick="change(${i},0,true)">Eliminar</button></div></div>`:'').join('')+(total?`<h3>Total · ${total} Bs</h3><button onclick="checkout()">Comprar (simulación)</button>`:'<p>Tu carrito está vacío.</p>')+'<p id="cart-sync-status" role="status">'+escapeHTML(cartSyncMessage)+'</p>'+(cartSyncMessage?'<button onclick="retryCartSync()">Reintentar sincronización</button>':'')+'<button onclick="goHome()">Continuar comprando</button>','carrito')
}
function goHome(){
 if(isCatalog){closePanel();return}
 const url=readContext('ikigai-last-catalog')?.url;
 const target=url&&sectionFiles.some(f=>url.split('?')[0]===base+f)?url:base+'index.html';
 // Al salir desde una página informativa, Atrás recupera esa página sin reabrir el carrito.
 history.replaceState(null,'',returnContext?.url||location.pathname+location.search);modal.close();location.assign(target);
}
function checkout(){
 if(!qty.some(Boolean))return cart();
 let draft={};try{draft=JSON.parse(sessionStorage.getItem('ikigai-checkout')||'{}')||{}}catch{}
 show('<h2>Compra simulada</h2><p>Modo de prueba: sin cobro ni envío. Inventario real pendiente; límite técnico de 99 unidades.</p><div aria-label="Resumen del pedido">'+books.map((b,i)=>qty[i]?'<p>'+b[0]+' × '+qty[i]+' · '+b[3]*qty[i]+' Bs</p>':'').join('')+'</div><p>Total: '+totalCents(books.map(b=>b[3]),qty)/100+' Bs</p><form id="checkout-form" novalidate>'+[['name','Nombre','name'],['phone','Teléfono','tel'],['address','Dirección','street-address']].map(([key,label,autocomplete])=>'<label>'+label+'<input name="'+key+'" type="'+(key==='phone'?'tel':'text')+'" required maxlength="200" autocomplete="'+autocomplete+'" value="'+escapeHTML(draft[key]||'')+'" aria-describedby="error-'+key+'"></label><p id="error-'+key+'" class="field-error" role="alert"></p>').join('')+'<label>Método de pago<select name="payment"><option value="test">Prueba — sin cobro</option></select></label><button>Confirmar pedido de prueba</button></form><p id="feedback" role="status"></p>','compra');
 $('#checkout-form').oninput=e=>{try{sessionStorage.setItem('ikigai-checkout',JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))}catch{}};
 $('#checkout-form').onsubmit=async e=>{
  e.preventDefault();const button=e.target.querySelector('button');if(button.disabled)return;const customer=Object.fromEntries(new FormData(e.target));let first=null;
  for(const key of ['name','phone','address']){const input=e.target.elements[key];const invalid=!customer[key].trim();input.setAttribute('aria-invalid',String(invalid));$('#error-'+key).textContent=invalid?'Este campo es obligatorio.':'';if(invalid&&!first)first=input}
  if(first){first.focus();return}
  button.disabled=true;button.textContent='Guardando…';
  try{await confirmDemo(customer)}finally{if(button.isConnected){button.disabled=false;button.textContent='Confirmar pedido de prueba'}}
 };

}
function profile(){return accountUI.profile()}
function info(i){if(i===0||i===3){location.assign(base+'sobre-nosotros.html'+(i===3?'#contacto':''));return}show(pages[i].map((t,j)=>j?'<p>'+t+'</p>':'<h2>'+t+'</h2>').join(''),`info/${i}`)}
function menu(){show(renderMenu(base,{ordersConfigured:Boolean(supabase)}),'menu')}
function preferences(){show('<h2>Preferencias</h2><p>El tema y el movimiento se conservan al navegar.</p><div class="preferences-controls"><button data-theme-toggle data-theme-text aria-pressed="false">Modo claro y oscuro</button><button data-motion-toggle aria-pressed="true">Desactivar animaciones</button></div>','preferencias')}

function requestOffer(kind,i){writeContext('ikigai-offer',{kind,index:i});const offer=(kind==='combos'?combos:promotions)[i];if(!offer)return;if(category!==0||section!==kind)selectCategory(0,kind,false);show('<h2>'+offer.name+'</h2><p>'+offer.description+'</p><p>Esta oferta requiere confirmar precio y disponibilidad. Actualmente no hay un canal de pedidos activo. No se ha enviado ninguna solicitud.</p><button onclick="goHome()">Volver a las ofertas</button>',`solicitud/${kind}/${i}`)}
function demoHistory(){let orders=[];try{orders=JSON.parse(localStorage.getItem('ikigai-demo-orders')||'[]');if(!Array.isArray(orders))orders=[]}catch{}show('<h2>Pedidos de prueba</h2><p>Registros locales de este navegador. Sin cobros ni envíos.</p>'+(orders.length?orders.slice().reverse().map(o=>'<div class="cart-item"><p>'+escapeHTML(o.id)+' · '+escapeHTML(o.total)+' Bs</p><p>'+escapeHTML(o.created_at)+'</p></div>').join(''):'<p>No hay pedidos de prueba.</p>'),'pedidos-prueba')}
render();badge()

// Formularios funcionales en el contenedor existente; composición final pendiente de Figma.
function accountForm(mode){return accountUI.open(mode)}
function logout(){return accountUI.logout()}
async function historyOrders(){
 if(!supabase)return profile();
 show('<h2>Historial de pedidos</h2><p role="status">Cargando pedidos…</p>','historial');
 try{const session=await supabase.auth.getSession();if(!session.data.session)return profile();
 const {data,error}=await supabase.from('orders').select('id,total,created_at,order_items(name,quantity,unit_price)').order('created_at',{ascending:false});if(error)throw error;if(location.hash!=='#historial')return;
 show('<h2>Historial de pedidos</h2><p>Pedidos de prueba: sin cobros ni envíos.</p>'+(data.length?data.map(o=>'<article class="history-order"><h3>Pedido '+escapeHTML(o.id)+'</h3><p>'+escapeHTML(new Date(o.created_at).toLocaleString('es-BO',{timeZone:'America/La_Paz'}))+'</p>'+(o.order_items||[]).map(item=>'<p>'+escapeHTML(item.name)+' × '+escapeHTML(item.quantity)+' · '+escapeHTML(item.unit_price)+' Bs por unidad</p>').join('')+'<p>Total: '+escapeHTML(o.total)+' Bs</p></article>').join(''):'<p>No tienes pedidos registrados.</p>'),'historial');
 }catch{if(location.hash==='#historial')show('<h2>Historial de pedidos</h2><p role="alert">No se pudo cargar el historial. Revisa la conexión e inténtalo de nuevo.</p><button onclick="historyOrders()">Reintentar</button>','historial')}
}
function showConfirmation(order){show('<h2>Pedido de prueba'+(order?' registrado':'')+'</h2>'+(order?'<p>'+escapeHTML(order.id)+'</p><p>Total: '+escapeHTML(order.total)+' Bs. Sin cobro ni envío. Registro local de demostración.</p>':'<p>No hay una confirmación disponible en esta sesión.</p>')+'<a class="button-link" href="'+base+'index.html">Volver al inicio</a>','confirmacion')}
async function confirmDemo(customer){
 let orderUser=null;const orderQty=[...qty];
 if(!qty.some(Boolean))return cart();
 if(!customer||['name','phone','address'].some(k=>typeof customer[k]!=='string'||!customer[k].trim()))return checkout();
 let id;const signature=JSON.stringify(orderQty);
 try{const pending=JSON.parse(localStorage.getItem('ikigai-pending-order')||'null');id=pending?.signature===signature?pending.id:crypto.randomUUID();localStorage.setItem('ikigai-pending-order',JSON.stringify({signature,id}))}catch{return show('<h2>No se pudo iniciar el pedido de prueba</h2><p>El carrito se conserva.</p>')}
 if(supabase){try{const {data:{session}}=await supabase.auth.getSession();if(session){orderUser=session.user.id;const result=await supabase.rpc('ikigai_record_demo_order',{p_expected_total:totalCents(books.map(b=>b[3]),orderQty)/100,p_owner:orderUser,p_request:id,p_items:orderQty.flatMap((quantity,index)=>quantity?[{index,quantity}]:[]),p_customer:customer});if(result.error)throw result.error;id=result.data;const currentSession=await supabase.auth.getSession();if(currentSession.data.session?.user.id!==orderUser){show('<h2>Tu sesión cambió</h2><p>Vuelve a iniciar sesión para consultar el historial del pedido de prueba.</p>');return}}}catch{show('<h2>No se pudo registrar el pedido de prueba</h2><p>No se pudo guardar en tu cuenta. El carrito se conserva. Revisa la conexión y vuelve a intentarlo.</p><button onclick="checkout()">Reintentar</button>');return}}
 const order={id,mode:'demo',customer,created_at:new Date().toISOString(),items:books.flatMap((b,i)=>orderQty[i]?[{name:b[0],quantity:orderQty[i],price:b[3]}]:[]),total:totalCents(books.map(b=>b[3]),orderQty)/100};
 try{const orderKey=orderUser?'ikigai-demo-orders:'+orderUser:'ikigai-demo-orders',saved=JSON.parse(localStorage.getItem(orderKey)||'[]');if(!Array.isArray(saved))throw Error();if(!saved.some(o=>o.id===id))localStorage.setItem(orderKey,JSON.stringify([...saved,orderUser?{...order,customer:undefined}:order]));}catch{return show('<h2>No se pudo registrar el pedido de prueba</h2><p>El carrito se conserva. Revisa el almacenamiento del navegador.</p>')}
 const next=qty.map((n,i)=>Math.max(0,n-orderQty[i]));if(!persistCart(next))return;qty=next;badge();try{localStorage.removeItem('ikigai-pending-order');sessionStorage.removeItem('ikigai-checkout')}catch{}writeContext('ikigai-confirmation',{id,total:order.total});showConfirmation(order);
}
Object.assign(window,{retryCartSync:()=>cartSync.retry(),gallery,accountUIFavorite:i=>accountUI.toggleFavorite(i),buy,stepQuantity,detail,addProduct,change,cart,checkout,profile,info,menu,preferences,accountForm,logout,historyOrders,confirmDemo,resetFilters,goHome,demoHistory,selectCategory,openDesserts,requestOffer});
accountUI.init();
cartSync.init();
window.setGenre=value=>{genre=value;render()};
restoreRoute();
window.addEventListener('hashchange',updateFooter);
if(isCatalog&&!location.hash&&savedContext?.section===section)requestAnimationFrame(()=>window.scrollTo(0,savedContext.scroll||0));

panel.addEventListener('click',e=>{const link=e.target.closest('.main-menu a');if(!link)return;if(link.getAttribute('aria-current')==='page'){e.preventDefault();closePanel()}else{rememberCatalog();history.replaceState(null,'',returnContext?.url||location.pathname+location.search);modal.close()}});
