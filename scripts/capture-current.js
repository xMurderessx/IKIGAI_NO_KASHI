import {chromium,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.TEST_URL||'http://127.0.0.1:4173/IKIGAI_NO_KASHI/';
const target=process.env.CAPTURE_DIR||'docs/capturas/manga-tema';await mkdir(target,{recursive:true});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium')});
const records=[];
try{
 for(const [width,height]of [[390,844],[1440,900]]){
  const c=await browser.newContext({viewport:{width,height},colorScheme:'light'}),p=await c.newPage();
  async function capture(name,fullPage=true){
   await p.waitForLoadState('load');await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(async i=>{i.loading='eager';try{await i.decode()}catch{}}))});
   if(!await p.evaluate(()=>[...document.images].every(image=>image.naturalWidth>0)))throw new Error('Imagen rota al capturar '+name);
   const path=`${target}/${name}-${width}.png`;await p.screenshot({path,fullPage,animations:'disabled'});records.push({path,url:p.url(),width,height,theme:await p.locator('html').getAttribute('data-theme')});
  }
  for(const theme of ['light','dark']){
   await p.goto(base);await p.evaluate(theme=>{localStorage.setItem('ikigai-theme',theme);sessionStorage.clear()},theme);await p.reload();
   await expect.poll(()=>p.locator('video').evaluate(v=>v.currentTime),{timeout:20000}).toBeGreaterThan(.1);
   await capture('inicio-'+theme);
   for(const file of ['lectura','postres','gorros','sobre-nosotros','404']){
    await p.goto(base+file+'.html');await capture(file+'-'+theme);
   }
   await p.goto(base+'postres.html');await p.locator('#menu-toggle').click();await capture('menu-'+theme,false);await p.keyboard.press('Escape');
   await p.goto(base+'lectura.html#preferencias');await capture('preferencias-'+theme,false);
   if(process.env.CAPTURE_ACCOUNTS==='true'){
    for(const mode of ['login','register','recover']){await p.goto(base+'lectura.html#'+mode);await expect(p.locator('dialog')).toBeVisible();await capture('cuenta-'+mode+'-'+theme,false)}
    await p.goto(base+'postres.html');await p.locator('.pastry-search summary').click();await p.locator('#search').fill('cafe');await capture('buscador-postres-'+theme);
   }
  }
  // Fotogramas reales del elemento video, con los controles HTML independientes.
  await p.goto(base);await expect.poll(()=>p.locator('video').evaluate(v=>v.readyState),{timeout:20000}).toBeGreaterThan(1);
  for(const time of [0,2,4,6]){
   await p.locator('video').evaluate(async(v,time)=>{v.pause();await new Promise(resolve=>{v.addEventListener('seeked',resolve,{once:true});v.currentTime=time+.01})},time);
   await capture('video-segundo-'+time,false);
  }
  await c.close();
 }
 await writeFile(target+'/indice.json',JSON.stringify({base,records},null,2));
 console.log(records.length+' capturas reales guardadas en '+target);
}finally{await browser.close()}
