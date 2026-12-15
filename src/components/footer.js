export function renderFooter(page=''){
 return '<footer aria-label="Información de IKIGAI NO KASHI"><a data-footer="about" href="sobre-nosotros.html" '+(page==='sobre-nosotros'?'aria-current="page"':'')+'>ABOUT</a><button data-footer="terms" onclick="info(1)" aria-haspopup="dialog">TERMS</button><button data-footer="privacy" onclick="info(2)" aria-haspopup="dialog">PRIVACY</button><a data-footer="contacto" href="sobre-nosotros.html#contacto">CONTACTO</a></footer>';
}
export function updateFooter(){
 let active=location.hash==='#info/1'?'terms':location.hash==='#info/2'?'privacy':location.pathname.endsWith('sobre-nosotros.html')?location.hash==='#contacto'?'contacto':'about':null;
 document.querySelectorAll('[data-footer]').forEach(item=>{if(item.dataset.footer===active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')});
}
