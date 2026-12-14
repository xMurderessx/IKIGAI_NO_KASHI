import { expect } from '@playwright/test';
import assert from 'node:assert/strict';
export async function verifyShop(page,{width,height,base}){
 await page.getByRole('navigation',{name:'Categorías',exact:true}).getByRole('button',{name:'Postres',exact:true}).click();
 await expect(page.locator('.dessert-group')).toHaveCount(4);
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:`test-results/postres-${width}x${height}.png`,fullPage:true});
 for(const [group,count] of [['Mochis',6],['Taiyaki',4],['Dorayaki',4],['Dango',4]]){
  await page.getByRole('button',{name:group,exact:true}).click();await expect(page.locator('.sweet-card')).toHaveCount(count);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(width===390){const names=await page.locator('.sweet-card h3').allTextContents();for(const name of names){await page.getByRole('button',{name:'Comprar '+name,exact:true}).click();await expect(page.locator('#panel h2')).toHaveText(name);await expect(page.locator('#panel img')).toHaveJSProperty('complete',true);await page.getByRole('button',{name:'Cerrar',exact:true}).click()}}
  if(group==='Mochis')await page.screenshot({path:`test-results/mochis-${width}x${height}.png`,fullPage:true});
  await page.getByRole('button',{name:'Catálogo de postres',exact:true}).click();
 }
 for(const name of ['Bebidas','Promociones','Combos']){await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.dessert-title')).toHaveText(name);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
 await page.getByRole('button',{name:'Pedir Combo mochi',exact:true}).click();await expect(page.locator('#panel')).toContainText('no especifica un precio');await page.reload();await expect(page.locator('#panel h2')).toHaveText('Combo mochi');await page.getByRole('button',{name:'Cerrar',exact:true}).click();
 await page.getByRole('button',{name:'Catálogo de postres',exact:true}).click();await page.getByRole('button',{name:'Mochis',exact:true}).click();
 await page.getByRole('button',{name:'Comprar Mochi de fresa',exact:true}).click();await page.locator('#quantity').fill('2');await page.getByRole('button',{name:/Añadir al carrito/}).click();await expect(page.locator('#panel')).toContainText('Total · 20 Bs');await page.getByRole('button',{name:'Cerrar',exact:true}).click();
 await page.getByRole('navigation',{name:'Categorías',exact:true}).getByRole('button',{name:'Gorros',exact:true}).click();
 await expect(page.locator('.hat-card')).toHaveCount(7);await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:`test-results/gorros-${width}x${height}.png`,fullPage:true});
 if(width===390){const names=await page.locator('.hat-info h3').allTextContents();for(const name of names){await page.getByRole('button',{name:'Información '+name,exact:true}).click();await expect(page.locator('#panel h2')).toHaveText(name);await page.getByRole('button',{name:'Cerrar',exact:true}).click()}}
 await page.locator('#search').fill('TURQUESA');await expect(page.locator('.hat-card')).toHaveCount(1);await page.getByRole('button',{name:'Limpiar búsqueda',exact:true}).click();
 await page.getByRole('button',{name:'Comprar Gorra Clásica Heavy Duty',exact:true}).click();await page.getByRole('button',{name:/Añadir al carrito/}).click();await expect(page.locator('#panel')).toContainText('Total · 120 Bs');await page.reload();await expect(page.locator('#panel')).toContainText('Total · 120 Bs');
 await page.getByRole('button',{name:'Eliminar Mochi de fresa',exact:true}).click();await page.getByRole('button',{name:'Eliminar Gorra Clásica Heavy Duty',exact:true}).click();await expect(page.locator('#panel')).toContainText('Tu carrito está vacío');await page.getByRole('button',{name:'Cerrar',exact:true}).click();
 await page.goto(base+'#postres/mochis');await page.reload();await expect(page.locator('.sweet-card')).toHaveCount(6);
 await page.goto(base+'#gorros');await page.reload();await expect(page.locator('.hat-card')).toHaveCount(7);
 const small=await page.locator('button:visible').evaluateAll(es=>es.filter(e=>{const r=e.getBoundingClientRect();return r.width<43.5||r.height<43.5}).map(e=>e.textContent));assert.deepEqual(small,[]);
 const clipped=await page.locator('.hat-actions button').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth).map(e=>e.textContent));assert.deepEqual(clipped,[],'Textos completos en botones de gorras');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.getByRole('navigation',{name:'Categorías',exact:true}).getByRole('button',{name:'Mangas',exact:true}).click();
}
