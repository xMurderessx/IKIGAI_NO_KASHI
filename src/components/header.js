import {themeControl} from '../services/preferences.js';
// Un solo encabezado; orden visual y de teclado idéntico en los tres catálogos.
export function renderHeader(category=1,{showMenu=true}={}){
 const profile='<button onclick="profile()" aria-label="Perfil"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><circle cx="16" cy="10" r="6"/><path d="M5 29a11 11 0 0122 0"/></svg></button>';
 const cart='<button onclick="cart()" aria-label="Carrito"><img src="./img/0.png" width="111" height="69" alt=""><small id="count"></small></button>';
 const menu='<button id="menu-toggle" onclick="menu()" aria-label="Menú" aria-haspopup="dialog" aria-controls="site-dialog" aria-expanded="false">☰</button>';
 const logo='<a class="header-brand" href="./index.html"><img src="./img/logo.png" width="421" height="207" alt="Ikigai no Kashi"></a>';
 return `<header><div class="header-inner"><div class="header-side header-left">${profile+cart}</div>${logo}<div class="header-side header-right">${themeControl()+(showMenu?menu:'')}</div></div></header>`;
}
