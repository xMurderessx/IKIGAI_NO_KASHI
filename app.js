import { cover as productCover, renderCatalog } from './src/components/catalog.js';
import { sanitizeCart, normalize, totalCents } from './src/utils/cart.js';
import { auth, supabase } from './src/services/supabase.js';
import { pages } from './src/data/pages.js';
import { books } from './src/data/catalog.js';
import { extras, promotions, combos } from './src/data/extras.js';
import { extraCover } from './src/components/extras.js';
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
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cover240=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-240.webp`, import.meta.url).href)
const cover480=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-480.webp`, import.meta.url).href)
const cover800=[1,2,3,4].map(n=>new URL(`./img/optimized/${n}-800.webp`, import.meta.url).href)
const images=cover240.map((_,i)=>[cover240[i],cover480[i],cover800[i]]);
const cover=i=>productCover(i,false,images);
function render(){
 if(!isCatalog)return;
 const result=renderCatalog({category,query:search.value,genre,images,section,extraImages:shopImages});
 document.body.dataset.category=['postres','mangas','gorros'][category];
 $('#clear-search').hidden=!search.value;
 $('#search-status').textContent=result.count+' productos encontrados';
 $('#catalog').innerHTML=result.html;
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
if($('#clear-search'))$('#clear-search').onclick=()=>{search.value='';render();search.focus()}
function resetFilters(){search.value='';genre='';render()}
// Las rutas hash funcionan al recargar en Pages y permiten Atrás/Adelante.
function show(html,route='aviso'){
 const target='#'+route;if(location.hash!==target)history.pushState({ikigaiPanel:true},'',target);
 panel.innerHTML=html;const heading=panel.querySelector('h2');if(heading){heading.id='panel-title';heading.tabIndex=-1}
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('#menu-toggle').setAttribute('aria-expanded',String(route==='menu'));
 heading?.focus({preventScroll:true});
}
function closePanel(){if(isCatalog)selectCategory(category,section);else{history.replaceState(null,'',location.pathname+location.search);modal.close()}$('#menu-toggle').focus()}
$('#close').onclick=closePanel
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
modal.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
modal.addEventListener('close',()=>$('#menu-toggle').setAttribute('aria-expanded','false'))
function restoreRoute(){
 const route=location.hash.slice(1);if(!route||route==='main'||route==='contacto'){modal.close();if(isCatalog){section=new URLSearchParams(location.search).get('seccion')||'catalogo';render()}return}
 if(/^(postres|mangas|gorros)(\/[-a-z]+)?$/.test(route)){const [name,child]=route.split('/');return selectCategory(['postres','mangas','gorros'].indexOf(name),child||'catalogo',false)}
 if(/^producto\/\d+$/.test(route)){const i=Number(route.split('/')[1]);if(books[i])return detail(i)}
 if(/^info\/[0-3]$/.test(route))return info(Number(route.split('/')[1]));
 if(route==='carrito')return cart();if(route==='compra')return checkout();if(route==='menu')return menu();if(route==='perfil')return profile();
 if(route==='historial')return historyOrders();
 if(['login','register','recover'].includes(route))return accountForm(route);
 if(route==='pedidos-prueba')return demoHistory();
 if(/^solicitud\/(combos|promociones)\/[0-3]$/.test(route)){const [,kind,index]=route.split('/');return requestOffer(kind,Number(index))}
 if(route==='confirmacion'){show('<h2>Pedido de prueba</h2><p>Consulta el historial de pedidos de prueba para ver la confirmación guardada.</p><button onclick="demoHistory()">Pedidos de prueba</button>','confirmacion');return}
 if(route==='password')return;
 location.replace(base+'404.html');
}
window.addEventListener('popstate',restoreRoute)
function detail(i){
 if(!Number.isInteger(i)||!books[i]){location.assign(base+'404.html');return;}
 const [name,author,tags,price,summary]=books[i]
 const targetCategory=i<4?1:extras[i-4].category==='gorros'?2:0;
 if(!isCatalog||pageCategory!==targetCategory){location.assign(base+sectionFiles[targetCategory]+'#producto/'+i);return;}
 show(`<h2>${name}</h2>${i<4?cover(i):extraCover(extras[i-4],shopImages)}<p>${author?author+' · ':''}${tags}</p><h3>${i<4?'Sinopsis y detalles':'Descripción'}</h3><p>${summary}</p><p>Disponibilidad: modo de prueba, inventario real pendiente.</p><label>Cantidad<input id="quantity" type="number" inputmode="numeric" min="1" max="99" step="1" value="1"></label><button onclick="addProduct(${i})">Añadir al carrito · ${price} Bs</button>`,`producto/${i}`)
}
function addProduct(i){
 const input=$('#quantity');input.setCustomValidity('');if(!input.reportValidity())return;
 if(qty[i]+Number(input.value)>99){input.setCustomValidity(`Puedes añadir como máximo ${99-qty[i]} unidades más.`);input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
 change(i,Number(input.value))
}
let qty=books.map(()=>0)
try{qty=sanitizeCart(JSON.parse(localStorage.ikigai||'null'),books.length)}catch{}
// Inventario real pendiente; limite de demostracion: 99 unidades.
function persistCart(next){try{localStorage.ikigai=JSON.stringify(next);return true}catch{show('<h2>No se pudo guardar</h2><p>Habilita el almacenamiento del navegador antes de continuar.</p>');return false}}
window.addEventListener('storage',e=>{if(e.key==='ikigai'||e.key===null){try{qty=sanitizeCart(JSON.parse(e.newValue),books.length);badge();if(location.hash==='#carrito')cart();if(location.hash==='#compra')checkout()}catch{}}})
function badge(){const count=qty.reduce((a,b)=>a+b,0);$('#count').textContent=count||'';$('header button[aria-label^="Carrito"]').setAttribute('aria-label',`Carrito${count?' ('+count+' productos)':''}`)}
function change(i,n){
 if(!Number.isInteger(i)||i<0||i>=books.length||!Number.isInteger(n))return
 const next=[...qty];next[i]=Math.min(99,Math.max(0,next[i]+n))
 if(!persistCart(next))return
 qty=next
 try{localStorage.removeItem('ikigai-pending-order')}catch{}
 badge();cart()
}
function cart(){
 const total=totalCents(books.map(b=>b[3]),qty)/100
 show('<h2>Carrito de compras</h2>'+books.map((b,i)=>qty[i]?`<div class="cart-item"><h3>${b[0]}</h3><p>${b[3]} Bs × ${qty[i]} = ${b[3]*qty[i]} Bs</p><div class="quantity-controls"><button aria-label="Disminuir ${b[0]}" onclick="change(${i},-1)">−</button><span aria-label="Cantidad">${qty[i]}</span><button aria-label="Aumentar ${b[0]}" onclick="change(${i},1)" ${qty[i]>=99?'disabled':''}>+</button><button aria-label="Eliminar ${b[0]}" onclick="change(${i},-${qty[i]})">Eliminar</button></div></div>`:'').join('')+(total?`<h3>Total · ${total} Bs</h3><button onclick="checkout()">Comprar (simulación)</button>`:'<p>Tu carrito está vacío.</p>')+'<button onclick="goHome()">Continuar comprando</button>','carrito')
}
function goHome(){closePanel();search.focus()}
function checkout(){
 if(!qty.some(Boolean))return cart();
 let draft={};try{draft=JSON.parse(sessionStorage.getItem('ikigai-checkout')||'{}')||{}}catch{}
 show('<h2>Compra simulada</h2><p>Modo de prueba: sin cobro ni envío. Inventario real pendiente; límite técnico de 99 unidades.</p><div aria-label="Resumen del pedido">'+books.map((b,i)=>qty[i]?'<p>'+b[0]+' × '+qty[i]+' · '+b[3]*qty[i]+' Bs</p>':'').join('')+'</div><p>Total: '+totalCents(books.map(b=>b[3]),qty)/100+' Bs</p><form id="checkout-form">'+[['name','Nombre','name'],['phone','Teléfono','tel'],['address','Dirección','street-address']].map(([key,label,autocomplete])=>'<label>'+label+'<input name="'+key+'" type="'+(key==='phone'?'tel':'text')+'" required maxlength="200" autocomplete="'+autocomplete+'" value="'+escapeHTML(draft[key]||'')+'"></label>').join('')+'<label>Método de pago<select name="payment"><option value="test">Prueba — sin cobro</option></select></label><button>Confirmar pedido de prueba</button></form><p id="feedback" role="status"></p>','compra');
 $('#checkout-form').oninput=e=>{try{sessionStorage.setItem('ikigai-checkout',JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))}catch{}};
 $('#checkout-form').onsubmit=e=>{e.preventDefault();const customer=Object.fromEntries(new FormData(e.target));if(['name','phone','address'].some(k=>!customer[k].trim())){$('#feedback').textContent='Completa todos los campos.';return}confirmDemo(customer)};
}
async function profile(){
 if(!supabase)return show('<h2>Cuenta de usuario</h2><p>Supabase no está configurado. Las cuentas reales no están disponibles en esta demostración.</p>','perfil');
 show('<h2>Mi cuenta</h2><p>Cargando perfil…</p>','perfil');
 try{
  const {data:{user},error}=await supabase.auth.getUser();
  if(location.hash!=='#perfil')return;
  if(error&&error.name!=='AuthSessionMissingError')throw error;
  if(!user)return accountForm('login');
  show('<h2>Mi perfil</h2><p>'+escapeHTML(user.email)+'</p><form id="profile-form"><label>Nombre<input name="name" required maxlength="100" autocomplete="name" value="'+escapeHTML(user.user_metadata.name||'')+'"></label><button>Guardar perfil</button></form><button onclick="historyOrders()">Historial de pedidos</button><button onclick="logout()">Cerrar sesión</button><p id="feedback" role="status"></p>','perfil');
  $('#profile-form').onsubmit=async e=>{e.preventDefault();try{const {error}=await supabase.auth.updateUser({data:{name:new FormData(e.target).get('name')}});if(error)throw error;$('#feedback').textContent='Perfil actualizado.'}catch(error){if($('#feedback'))$('#feedback').textContent=error.message}};
 }catch{show('<h2>No se pudo cargar la cuenta</h2><p>Comprueba la conexión e inténtalo de nuevo.</p><button onclick="profile()">Reintentar</button>','perfil')}
}
function info(i){if(i===0||i===3){location.assign(base+'sobre-nosotros.html'+(i===3?'#contacto':''));return}show(pages[i].map((t,j)=>j?'<p>'+t+'</p>':'<h2>'+t+'</h2>').join(''),`info/${i}`)}
function menu(){show('<h2>Menú</h2><nav class="main-menu" aria-label="Menú principal">'+[['postres.html','Postres'],['lectura.html','Mangas / Lectura'],['gorros.html','Gorros'],['sobre-nosotros.html','Sobre nosotros']].map(([file,label])=>'<a href="'+base+file+'" '+(location.pathname.endsWith(file)?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>','menu')}

function requestOffer(kind,i){const offer=(kind==='combos'?combos:promotions)[i];if(!offer)return;if(category!==0||section!==kind)selectCategory(0,kind,false);show('<h2>'+offer.name+'</h2><p>'+offer.description+'</p><p>El prototipo no especifica un precio para esta opción. Consulta sus condiciones antes de confirmar un pedido; no se realizará ningún cobro.</p><button onclick="info(3)">Consultar en Contacto</button>',`solicitud/${kind}/${i}`)}
function demoHistory(){let orders=[];try{orders=JSON.parse(localStorage.getItem('ikigai-demo-orders')||'[]');if(!Array.isArray(orders))orders=[]}catch{}show('<h2>Pedidos de prueba</h2><p>Registros locales de este navegador. Sin cobros ni envíos.</p>'+(orders.length?orders.slice().reverse().map(o=>'<div class="cart-item"><p>'+escapeHTML(o.id)+' · '+escapeHTML(o.total)+' Bs</p><p>'+escapeHTML(o.created_at)+'</p></div>').join(''):'<p>No hay pedidos de prueba.</p>'),'pedidos-prueba')}
render();badge()

// Formularios funcionales en el contenedor existente; composición final pendiente de Figma.
function accountForm(mode){
 const titles={login:'Iniciar sesión',register:'Registro',recover:'Recuperar contraseña'};
 show('<h2>'+titles[mode]+'</h2><form id="account-form">'+(mode==='register'?'<label>Nombre<input name="name" required maxlength="100" autocomplete="name"></label>':'')+'<label>Correo<input name="email" type="email" required autocomplete="email"></label>'+(mode!=='recover'?'<label>Contraseña<input name="password" type="password" required minlength="8" autocomplete="'+(mode==='login'?'current-password':'new-password')+'"></label>':'')+'<button>Continuar</button></form><p id="feedback" role="status"></p><button onclick="accountForm(&quot;register&quot;)">Crear cuenta</button><button onclick="accountForm(&quot;recover&quot;)">Recuperar contraseña</button><button onclick="profile()">Iniciar sesión</button>',mode);
 $('#account-form').onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;const d=new FormData(e.target);try{const result=await (mode==='login'?auth.login(d.get('email'),d.get('password')):mode==='register'?auth.register(d.get('email'),d.get('password'),d.get('name')):auth.recover(d.get('email')));if(result.error)throw result.error;if(mode==='login')return profile();$('#feedback').textContent=mode==='register'?'Revisa tu correo para confirmar la cuenta.':'Si la cuenta existe, recibirás instrucciones por correo.'}catch(error){$('#feedback').textContent=error.message}finally{button.disabled=false}};
}
async function logout(){try{const {error}=await auth.logout();if(error)throw error;profile()}catch{show('<h2>No se pudo cerrar la sesión</h2><button onclick="logout()">Reintentar</button>','perfil')}}
async function historyOrders(){
 if(!supabase)return profile();
 const {data,error}=await supabase.from('orders').select('id,total,created_at').order('created_at',{ascending:false});
 show('<h2>Historial de pedidos</h2>'+ (error?'<p>No se pudo cargar el historial. Revisa la configuración de Supabase.</p>':data.length?data.map(o=>'<p>'+escapeHTML(o.id)+' · '+escapeHTML(o.total)+' Bs · '+escapeHTML(o.created_at)+'</p>').join(''):'<p>No tienes pedidos registrados.</p>'),'historial');
}
function confirmDemo(customer){
 if(!qty.some(Boolean))return cart();
 if(!customer||['name','phone','address'].some(k=>typeof customer[k]!=='string'||!customer[k].trim()))return checkout();
 let id;const signature=JSON.stringify(qty);
 try{const pending=JSON.parse(localStorage.getItem('ikigai-pending-order')||'null');id=pending?.signature===signature?pending.id:crypto.randomUUID();localStorage.setItem('ikigai-pending-order',JSON.stringify({signature,id}))}catch{return show('<h2>No se pudo iniciar el pedido de prueba</h2><p>El carrito se conserva.</p>')}
 const order={id,mode:'demo',customer,created_at:new Date().toISOString(),items:books.flatMap((b,i)=>qty[i]?[{name:b[0],quantity:qty[i],price:b[3]}]:[]),total:totalCents(books.map(b=>b[3]),qty)/100};
 try{const saved=JSON.parse(localStorage.getItem('ikigai-demo-orders')||'[]');if(!Array.isArray(saved))throw Error();if(!saved.some(o=>o.id===id))localStorage.setItem('ikigai-demo-orders',JSON.stringify([...saved,order]));}catch{return show('<h2>No se pudo registrar el pedido de prueba</h2><p>El carrito se conserva. Revisa el almacenamiento del navegador.</p>')}
 const next=books.map(()=>0);if(!persistCart(next))return;qty=next;badge();try{localStorage.removeItem('ikigai-pending-order');sessionStorage.removeItem('ikigai-checkout')}catch{}show('<h2>Pedido de prueba registrado</h2><p>'+escapeHTML(id)+'</p><p>Total: '+order.total+' Bs. Sin cobro ni envío. Registro local de demostración.</p><button onclick="demoHistory()">Pedidos de prueba</button>','confirmacion');
}
Object.assign(window,{detail,addProduct,change,cart,checkout,profile,info,menu,accountForm,logout,historyOrders,confirmDemo,resetFilters,goHome,demoHistory,selectCategory,openDesserts,requestOffer});
if(supabase){supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY'){
 show('<h2>Nueva contraseña</h2><form id="password-form"><label>Contraseña<input type="password" name="password" minlength="8" required autocomplete="new-password"></label><button>Guardar contraseña</button></form><p id="feedback" role="status"></p>');
 $('#password-form').onsubmit=async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password:new FormData(e.target).get('password')});$('#feedback').textContent=error?error.message:'Contraseña actualizada.'};
 }})}

window.setGenre=value=>{genre=value;render()};
restoreRoute();
