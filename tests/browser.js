import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { verifyShop } from './shop-flows.js';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium'),headless:true});
const base=process.env.TEST_URL||'http://127.0.0.1:5173/IKIGAI_NO_KASHI/';
const viewports=[[320,568],[360,800],[375,667],[390,844],[393,852],[412,915],[430,932],[768,1024],[820,1180],[1024,1366],[1280,720],[1366,768],[1440,900],[1920,1080]];
const results=[];const errors=[];
await mkdir('test-results',{recursive:true});
async function close(page){await page.getByRole('button',{name:'Cerrar',exact:true}).click();await expect(page.locator('dialog')).not.toBeVisible()}
async function bounds(page,label){
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${label}: ancho de página`);
 assert.equal(await page.locator('dialog[open]').evaluateAll(es=>es.every(e=>e.scrollWidth<=e.clientWidth)),true,`${label}: ancho de panel`);
 const small=await page.locator('button:visible,select:visible,input:visible').evaluateAll(es=>es.filter(e=>{const r=e.getBoundingClientRect();return r.width<43.5||r.height<43.5}).map(e=>e.outerHTML));
 assert.deepEqual(small,[],`${label}: controles táctiles`);
}
try{
 for(const [width,height] of viewports){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<768,isMobile:width<768,deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(base);
  await expect(page.locator('#catalog article')).toHaveCount(4);
  await page.evaluate(()=>document.fonts.ready);
  await bounds(page,'inicio');
  await page.screenshot({path:`test-results/inicio-${width}x${height}.png`,fullPage:true});
  // Recorridos 1–3: categoría, los cuatro detalles, búsqueda y combinación de filtros.
  await page.getByRole('button',{name:'Postres',exact:true}).click();await expect(page.locator('.dessert-group')).toHaveCount(4);
  await page.getByRole('button',{name:'Gorros',exact:true}).click();await expect(page.locator('.hat-card')).toHaveCount(7);
  await page.getByRole('button',{name:'Mangas',exact:true}).click();
  const names=['El chico que me gusta no es un chico','One Piece','Berserk','Chainsaw Man'];
  for(let i=0;i<names.length;i++){
   await page.getByRole('button',{name:`Ver ${names[i]}`,exact:true}).click();
   await expect(page.locator('#panel h2')).toHaveText(names[i]);
   assert.match(await page.locator('#panel img').getAttribute('alt'),new RegExp(names[i]));
   await bounds(page,'detalle');await close(page);
  }
  await page.locator('#search').fill('FICCION');await expect(page.locator('#catalog article')).toHaveCount(1);
  await page.getByRole('button',{name:'Limpiar búsqueda',exact:true}).click();
  await page.locator('#search').fill('Tatsuki');await page.getByRole('button',{name:'Ver Chainsaw Man',exact:true}).click();await close(page);
  await page.getByRole('button',{name:'Limpiar búsqueda',exact:true}).click();
  await page.getByRole('combobox',{name:'Géneros'}).selectOption('Aventura');await expect(page.locator('#catalog article')).toHaveCount(2);
  await page.locator('#search').fill('Berserk');await expect(page.locator('#catalog article')).toHaveCount(1);
  await page.getByRole('button',{name:'Restablecer filtros',exact:true}).click();
  await page.locator('#search').fill('sin-coincidencias');await expect(page.locator('#catalog')).toContainText('Sin coincidencias');
  await page.getByRole('button',{name:'Restablecer filtros',exact:true}).click();
  // Recorridos 4–5 y caso solicitado: 2 Berserk + 1 Chainsaw = 110 Bs.
  await page.getByRole('button',{name:'Ver Berserk',exact:true}).click();await page.locator('#quantity').fill('2');
  await page.getByRole('button',{name:/Añadir al carrito/}).click();await expect(page.locator('#panel')).toContainText('Total · 80 Bs');
  await page.getByRole('button',{name:'Continuar comprando',exact:true}).click();
  await page.getByRole('button',{name:'Ver Chainsaw Man',exact:true}).click();await page.getByRole('button',{name:/Añadir al carrito/}).click();
  await expect(page.locator('#panel')).toContainText('Total · 110 Bs');
  await page.reload();await expect(page.locator('#panel')).toContainText('Total · 110 Bs');await expect(page.locator('#count')).toHaveText('3');
  await page.getByRole('button',{name:'Disminuir Berserk',exact:true}).click();await expect(page.locator('#panel')).toContainText('Total · 70 Bs');
  await page.getByRole('button',{name:'Aumentar Berserk',exact:true}).click();await expect(page.locator('#panel')).toContainText('Total · 110 Bs');
  await page.getByRole('button',{name:'Eliminar Chainsaw Man',exact:true}).click();await expect(page.locator('#panel')).toContainText('Total · 80 Bs');
  await page.getByRole('button',{name:'Eliminar Berserk',exact:true}).click();await expect(page.locator('#panel')).toContainText('Tu carrito está vacío');
  await expect(page.getByRole('button',{name:'Comprar (simulación)',exact:true})).toHaveCount(0);await close(page);
  // Recorrido 6: solo se certifica el estado sin proveedor, nunca una cuenta simulada.
  await page.getByRole('button',{name:'Perfil',exact:true}).click();await expect(page.locator('#panel')).toContainText('Supabase no está configurado');await close(page);
  // Recorrido 7: formulario inválido, borrador, compra local y registro único.
  await page.getByRole('button',{name:'Ver Berserk',exact:true}).click();await page.locator('#quantity').fill('2');await page.getByRole('button',{name:/Añadir al carrito/}).click();
  await page.getByRole('button',{name:'Comprar (simulación)',exact:true}).click();
  await page.getByRole('button',{name:'Confirmar pedido de prueba',exact:true}).click();await expect(page.locator('#checkout-form')).toBeVisible();
  await page.locator('[name="name"]').fill('Cliente de prueba');await page.locator('[name="phone"]').fill('70000000');await page.locator('[name="address"]').fill('Dirección de prueba');
  await page.goBack();await expect(page.locator('#panel h2')).toHaveText('Carrito de compras');await page.goForward();
  await expect(page.locator('[name="name"]')).toHaveValue('Cliente de prueba');
  await bounds(page,'compra');
  await page.getByRole('button',{name:'Confirmar pedido de prueba',exact:true}).click();await expect(page.locator('#panel h2')).toHaveText('Pedido de prueba registrado');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ikigai-demo-orders'))[0].total),80);
  await page.evaluate(()=>window.confirmDemo());assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ikigai-demo-orders')).length),1);
  await close(page);
  // Recorridos 8–9: menú, footer, regreso al inicio, teclado y orientación horizontal.
  await page.getByRole('button',{name:'Menú',exact:true}).click();await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded','true');
  await page.getByRole('button',{name:'Sobre nosotros',exact:true}).click();await expect(page.locator('#panel')).toContainText('Misión');await close(page);
  for(const name of ['ABOUT','TERMS','PRIVACY','CONTACTO']){await page.getByRole('button',{name,exact:true}).click();await bounds(page,name);await close(page)}
  await page.getByRole('button',{name:'Menú',exact:true}).click();await page.getByRole('button',{name:'Pedidos de prueba',exact:true}).click();await expect(page.locator('#panel')).toContainText('80 Bs');await close(page);
  await page.getByRole('button',{name:'Menú',exact:true}).click();await page.keyboard.press('Escape');await expect(page.locator('dialog')).not.toBeVisible();
  await page.locator('header a').click();await expect(page.locator('#catalog article')).toHaveCount(4);
  await page.getByRole('button',{name:'Ver One Piece',exact:true}).click();await page.reload();await expect(page.locator('#panel h2')).toHaveText('One Piece');await close(page);
  await page.goto(base+'#no-existe');await expect(page.locator('#panel h2')).toHaveText('Página no encontrada');await page.getByRole('button',{name:'Volver al inicio',exact:true}).click();
  await verifyShop(page,{width,height,base});
  if(width<768){await page.setViewportSize({width:height,height:width});await bounds(page,'horizontal');await page.getByRole('button',{name:'Menú',exact:true}).click();await bounds(page,'menú horizontal');await close(page)}
  // Recorrido 10: cambiar ancho manteniendo el catálogo y la navegación operativos.
  if(width>=1280){await page.setViewportSize({width:390,height:844});await bounds(page,'redimensionar a móvil');await page.setViewportSize({width,height});await bounds(page,'volver a PC');await page.locator('#search').focus();await page.keyboard.press('Tab');assert.notEqual(await page.evaluate(()=>document.activeElement.tagName),'BODY')}
  results.push({viewport:`${width}x${height}`,status:'OK',cart110:true,postres:18,gorros:7,mixedCart120:true,flows:'Mangas, Postres, Gorros y carrito mixto aprobados; autenticación real pendiente de Supabase'});
  console.log(`${width}x${height}: OK, 110 Bs, controles >=44px, sin desbordamiento`);
  await context.close();
 }
 assert.deepEqual(errors,[]);
 await writeFile('test-results/resultados.json',JSON.stringify({base,results,errors,auth:'No probado contra un proveedor real'},null,2));
}finally{await browser.close()}
