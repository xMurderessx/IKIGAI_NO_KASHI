import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
const base=process.env.TEST_URL||'http://127.0.0.1:5173/IKIGAI_NO_KASHI/';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium'),headless:true});
const sizes=[[320,568],[360,800],[375,667],[390,844],[393,852],[412,915],[430,932],[768,1024],[820,1180],[1024,1366],[1280,720],[1366,768],[1440,900],[1920,1080]];
const results=[];await mkdir('test-results/multipagina',{recursive:true});
async function close(p){await p.getByRole('button',{name:'Cerrar',exact:true}).click();await expect(p.locator('dialog')).not.toBeVisible()}
async function menu(p,label){await p.getByRole('button',{name:'Menú',exact:true}).click();await p.getByRole('navigation',{name:'Menú principal'}).getByRole('link',{name:label,exact:true}).click()}
async function layout(p,name,w,h){await p.waitForLoadState('load');await expect.poll(()=>p.evaluate(()=>getComputedStyle(document.body).margin)).toBe('0px');await p.evaluate(()=>document.fonts.ready);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name);await p.screenshot({path:`test-results/multipagina/${name}-${w}.png`,fullPage:true});}
try{
 for(const [width,height]of sizes){
  const c=await browser.newContext({viewport:{width,height}});const p=await c.newPage();const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('inexistente'))errors.push(r.status()+' '+r.url())});
  await p.goto(base);await expect(p.locator('.entrance-links a')).toHaveCount(3);await expect(p.locator('#catalog')).toHaveCount(0);await layout(p,'inicio',width,height);
  await p.getByRole('link',{name:'Lectura',exact:true}).click();await expect(p.locator('#catalog article')).toHaveCount(4);await layout(p,'lectura',width,height);
  await p.locator('#search').fill('BERSERK');await p.getByRole('button',{name:'Ver Berserk',exact:true}).click();await p.getByRole('button',{name:/Añadir al carrito/}).click();await expect(p.locator('#panel')).toContainText('Total · 40 Bs');await close(p);
  await p.getByRole('button',{name:'Menú',exact:true}).click();await expect(p.locator('.main-menu a')).toHaveCount(4);await layout(p,'menu',width,height);await p.keyboard.press('Escape');await expect(p.locator('dialog')).not.toBeVisible();
  await menu(p,'Postres');await expect(p.locator('.dessert-group')).toHaveCount(4);await layout(p,'postres',width,height);
  await p.getByRole('button',{name:'Mochis',exact:true}).click();await expect(p.locator('.sweet-card')).toHaveCount(6);await p.reload();await expect(p.locator('.sweet-card')).toHaveCount(6);
  await p.getByRole('button',{name:'Comprar Mochi de fresa',exact:true}).click();await p.getByRole('button',{name:/Añadir al carrito/}).click();await expect(p.locator('#panel')).toContainText('Total · 50 Bs');await close(p);
  await menu(p,'Gorros');await expect(p.locator('.hat-card')).toHaveCount(7);await layout(p,'gorros',width,height);
  await p.getByRole('button',{name:'Información Gorra “Urban Dusty Rose”',exact:true}).click();await expect(p.locator('#panel')).toContainText('terracota');await p.getByRole('button',{name:/Añadir al carrito/}).click();await expect(p.locator('#panel')).toContainText('Total · 130 Bs');await p.reload();await expect(p.locator('#panel')).toContainText('Total · 130 Bs');
  await p.getByRole('button',{name:'Aumentar Berserk',exact:true}).click();await expect(p.locator('#panel')).toContainText('Total · 170 Bs');await p.getByRole('button',{name:'Disminuir Berserk',exact:true}).click();await expect(p.locator('#panel')).toContainText('Total · 130 Bs');
  await p.getByRole('button',{name:'Comprar (simulación)',exact:true}).click();await p.getByRole('button',{name:'Confirmar pedido de prueba',exact:true}).click();await expect(p.locator('#checkout-form')).toBeVisible();await p.locator('[name=name]').fill('Prueba multipágina');await p.locator('[name=phone]').fill('70000000');await p.locator('[name=address]').fill('Dirección de prueba');await p.getByRole('button',{name:'Confirmar pedido de prueba',exact:true}).click();await expect(p.locator('#panel h2')).toHaveText('Pedido de prueba registrado');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ikigai-demo-orders')).at(-1).total),130);await close(p);
  await menu(p,'Sobre nosotros');await expect(p.locator('main')).toContainText('Misión');await layout(p,'sobre-nosotros',width,height);
  for(const file of ['lectura','postres','gorros','sobre-nosotros']){await p.goto(base+file+'.html');await p.reload();await expect(p.locator('main')).not.toBeEmpty();await p.locator('header a').click();await expect(p.locator('.entrance-links a')).toHaveCount(3)}
  await p.goto(base+'lectura.html');await p.getByRole('button',{name:'Menú',exact:true}).click();await p.mouse.click(1,1);await expect(p.locator('dialog')).not.toBeVisible();
  await menu(p,'Postres');await p.goBack();await expect(p).toHaveURL(/lectura\.html/);await p.goForward();await expect(p).toHaveURL(/postres\.html/);
  await p.goto(base+'gorros.html#producto/9999');await expect(p).toHaveURL(/404\.html/);await expect(p.locator('main')).toContainText('Ha ocurrido un error');await layout(p,'404',width,height);await p.getByRole('link',{name:'Volver al inicio',exact:true}).click();await expect(p.locator('.entrance-links a')).toHaveCount(3);
  const response=await p.goto(base+'ruta/inexistente.html');assert.equal(response.status(),404);await expect(p.locator('main')).toContainText('Ha ocurrido un error');await p.getByRole('link',{name:'Volver al inicio',exact:true}).click();await expect(p.locator('.entrance-links a')).toHaveCount(3);
  assert.deepEqual(errors,[]);results.push({width,height,status:'OK',sharedCart:130,errors});console.log(`${width}×${height}: multipágina, menú, carrito 130 Bs y 404 OK`);await c.close();
 }
 const offline=await browser.newContext({javaScriptEnabled:false});const page=await offline.newPage();await page.goto(base);await expect(page.locator('.entrance-links a')).toHaveCount(3);await page.getByRole('link',{name:'Postres',exact:true}).click();await expect(page.locator('.dessert-group')).toHaveCount(4);await offline.close();
 const broken=await browser.newContext();await broken.route('**/*.js',r=>r.abort());const q=await broken.newPage();await q.goto(base);await expect(q.locator('.entrance-links a')).toHaveCount(3);await expect(q.locator('.entrance-brand img')).toBeVisible();await broken.close();
 const storageBlocked=await browser.newContext();await storageBlocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage blocked','SecurityError')}}));const blockedPage=await storageBlocked.newPage();await blockedPage.goto(base+'lectura.html');await expect(blockedPage.locator('#catalog article')).toHaveCount(4);await blockedPage.getByRole('button',{name:'Ver Berserk',exact:true}).click();await blockedPage.getByRole('button',{name:/Añadir al carrito/}).click();await expect(blockedPage.locator('#panel')).toContainText('No se pudo guardar');await storageBlocked.close();
 await writeFile('test-results/multipagina/resultados.json',JSON.stringify({base,results,noJavaScript:'OK',blockedJavaScript:'OK',auth:'Sin Supabase configurado; no se certifica autenticación real'},null,2));
}finally{await browser.close()}
