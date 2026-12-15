export function renderMenu(base,{ordersConfigured=false}={}){
 const link=(file,label,key)=>`<a href="${base+file}" data-menu="${key}" ${location.pathname.endsWith(file)?'aria-current="page"':''}>${label}</a>`;
 const action=(fn,label,key)=>`<button onclick="${fn}" data-menu="${key}">${label}</button>`;
 return '<h2>Menú</h2><nav class="main-menu" aria-label="Menú principal">'+
 '<section class="menu-group" aria-labelledby="menu-main"><h3 id="menu-main">Navegación principal</h3>'+link('index.html','Inicio','inicio')+link('lectura.html','Lecturas','lectura')+link('postres.html','Postres','postres')+link('gorros.html','Gorros','gorros')+'</section>'+
 '<section class="menu-group" aria-labelledby="menu-account"><h3 id="menu-account">Cuenta y compras</h3>'+action('profile()','Mi cuenta','account')+action('cart()','Carrito de compras','cart')+action(ordersConfigured?'historyOrders()':'demoHistory()',ordersConfigured?'Mis pedidos':'Mis pedidos de prueba','orders')+'</section>'+
 '<section class="menu-group" aria-labelledby="menu-info"><h3 id="menu-info">Información</h3>'+link('sobre-nosotros.html','Sobre nosotros (ABOUT)','about')+action('info(1)','Términos y condiciones (TERMS)','terms')+action('info(2)','Política de privacidad (PRIVACY)','privacy')+`<a href="${base}sobre-nosotros.html#contacto" data-menu="contact">Contacto (CONTACTO)</a></section>`+
 '<section class="menu-group" aria-labelledby="menu-preferences"><h3 id="menu-preferences">Preferencias</h3><button data-theme-toggle data-theme-text aria-pressed="false">Modo claro y oscuro</button><button data-motion-toggle aria-pressed="true">Desactivar animaciones</button></section></nav>';
}
