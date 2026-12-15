import {chromium,expect} from '@playwright/test';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
export async function verifyLoading(browser,base){
 await mkdir('test-results/carga',{recursive:true});
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference'});
 await context.route('**/*.woff2',async route=>{await new Promise(resolve=>setTimeout(resolve,2500));try{await route.continue()}catch{}});
 const p=await context.newPage();try{
  await p.goto(base,{waitUntil:'domcontentloaded'});await expect(p.locator('.brand-loader')).toBeVisible();
  await p.locator('.brand-loader img').evaluate(image=>image.decode());await expect(p.locator('.entrance-links a')).toHaveCount(3);
  assert.equal(await p.locator('.brand-loader').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
  await p.screenshot({path:'test-results/carga/logo-carga-controlada.png'});
  await expect(p.locator('.brand-loader')).toHaveCount(0,{timeout:2500});
  await p.getByRole('link',{name:'Lecturas',exact:true}).click();await expect(p.locator('#catalog article')).toHaveCount(4);
 }finally{await context.close()}
 const reduced=await browser.newContext({reducedMotion:'reduce'}),q=await reduced.newPage();try{await q.goto(base);await expect(q.locator('.brand-loader')).toHaveCount(0);await expect(q.locator('.entrance-links a')).toHaveCount(3)}finally{await reduced.close()}
 await writeFile('test-results/carga/resultados.json',JSON.stringify({conditions:'Fuentes demoradas 2,5 s para probar el indicador real',logo:'Decodificado; revelación CSS activa',navigation:'Enlaces presentes; overlay sin interceptar clics',safetyExit:'Retirado sin esperar las fuentes demoradas ni el video',reducedMotion:'Sin introducción'},null,2));
}
if(process.argv[1]?.endsWith('loading-browser.js')){const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium')});try{await verifyLoading(browser,process.env.TEST_URL||'http://127.0.0.1:4173/IKIGAI_NO_KASHI/');console.log('Carga con logo, salida de seguridad y movimiento reducido OK')}finally{await browser.close()}}
