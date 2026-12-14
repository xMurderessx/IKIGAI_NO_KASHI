import {chromium,expect} from '@playwright/test';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import {mkdir,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium')});
const base='http://127.0.0.1:5180/IKIGAI_NO_KASHI/';
await mkdir('test-results/arranque',{recursive:true});const results=[];
try{
 for(const [mode,root]of [['http',base],['file',pathToFileURL(resolve('index.html')).href.replace(/index\.html$/,'')]]){
  for(const width of [390,1440]){
   const context=await browser.newContext({viewport:{width,height:width===390?844:900}}),p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await p.goto(root+'index.html');await p.getByRole('button',{name:'Menú',exact:true}).click();await expect(p.locator('#entrance-dialog')).toBeVisible();await p.keyboard.press('Escape');await expect(p.locator('#entrance-menu')).toBeFocused();
   await p.getByRole('button',{name:'Activar modo oscuro',exact:true}).click();await expect(p.locator('html')).toHaveAttribute('data-theme','dark');await p.getByRole('link',{name:'Lecturas',exact:true}).click();await expect(p.locator('html')).toHaveAttribute('data-theme','dark');await expect(p.locator('#catalog article')).toHaveCount(4);
   for(const file of ['lectura','postres','gorros','sobre-nosotros','404']){await p.goto(root+file+'.html');await p.reload();await expect(p.locator('main')).not.toBeEmpty();await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(async i=>{i.loading='eager';await i.decode()}))});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.screenshot({path:`test-results/arranque/${mode}-${file}-${width}.png`,fullPage:true,animations:'disabled'})}
   await p.goto(root+'lectura.html');await p.getByRole('button',{name:'Ver Berserk',exact:true}).click();await p.locator('#add-product').click();await p.goto(root+'postres.html?seccion=mochis');await p.getByRole('button',{name:'Comprar Mochi de fresa',exact:true}).click();await p.locator('#add-product').click();await p.goto(root+'gorros.html');await p.getByRole('button',{name:'Comprar Gorra “Urban Dusty Rose”',exact:true}).click();await p.locator('#add-product').click();await p.getByRole('button',{name:'Ver carrito',exact:true}).click();await expect(p.locator('#count')).toHaveText('3');await expect(p.locator('#panel')).toContainText('Total · 130 Bs');
   await p.reload();await expect(p.locator('#panel')).toContainText('Total · 130 Bs');await p.locator('#close').click();await expect(p.locator('dialog')).not.toBeVisible();
   await p.locator('#menu-toggle').click();await p.getByRole('button',{name:'Activar modo claro',exact:true}).click();await p.keyboard.press('Escape');await p.locator('.header-brand').click();await expect(p.locator('html')).toHaveAttribute('data-theme','light');await p.getByRole('button',{name:'Menú',exact:true}).click();await p.getByRole('link',{name:'Postres',exact:true}).last().click();await expect(p.locator('.dessert-group')).toHaveCount(4);
   assert.deepEqual(errors,[]);results.push({mode,width,content:'OK',homeMenu:'OK',theme:'OK',sharedTotal:130,errors});console.log(mode,width,'sin Vite: HTML, menú, oscuro y carrito 130 Bs OK');await context.close();
  }
 }
 const context=await browser.newContext({javaScriptEnabled:false}),p=await context.newPage();for(const file of ['lectura','postres','gorros']){await p.goto(base+file+'.html');await expect(p.locator('#catalog')).not.toBeEmpty();await expect(p.locator('header')).toBeVisible()}await context.close();
 await writeFile('test-results/arranque/resultados.json',JSON.stringify({results,noJS:'HTML reales visibles sin JavaScript'},null,2));
}finally{await browser.close()}
