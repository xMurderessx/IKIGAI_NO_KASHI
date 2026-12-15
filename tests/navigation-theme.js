import {expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

// Pruebas de la portada decorativa, el encabezado común y las preferencias globales.
export async function verifyMedia(p,{base,width,height}){
 if(![390,1440].includes(width))return;
 const configured=await p.evaluate(()=>Boolean(JSON.parse(document.querySelector('#ikigai-public-config')?.textContent||'{}').VITE_SUPABASE_URL));
 await mkdir('test-results/media',{recursive:true});
 await p.evaluate(()=>{localStorage.setItem('ikigai-theme','light');localStorage.removeItem('ikigai-motion')});
 await p.goto(base);
 await expect(p.locator('#entrance-menu,#entrance-dialog,#video-toggle,.media-toggle')).toHaveCount(0);
 await expect(p.locator('.entrance-links a')).toHaveCount(3);
 const video=p.locator('video');
 await expect.poll(()=>video.evaluate(v=>v.currentTime),{timeout:20000}).toBeGreaterThan(.1);
 const media=await video.evaluate(v=>({src:v.currentSrc,duration:v.duration,width:v.videoWidth,height:v.videoHeight,muted:v.muted,loop:v.loop,inline:v.playsInline,controls:v.controls}));
 assert.ok(media.duration>=10&&media.duration<=15);assert.ok(media.muted&&media.loop&&media.inline&&!media.controls);
 assert.ok(width<768?media.height>media.width:media.width>media.height);
 assert.match(media.src,/manga-(mobile|desktop)\.mp4/);
 await video.evaluate(v=>{v.currentTime=v.duration-.15});
 await expect.poll(()=>video.evaluate(v=>v.currentTime),{timeout:5000}).toBeLessThan(2);
 await p.screenshot({path:`test-results/media/inicio-manga-${width}.png`,fullPage:true,animations:'disabled'});
 await p.locator('[data-theme-toggle]').click();
 await expect(p.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(p.locator('[data-theme-toggle]')).toHaveAttribute('aria-label','Activar modo claro');
 for(const file of ['lectura','postres','gorros','sobre-nosotros','404']){
  await p.goto(base+file+'.html');await p.reload();
  await expect(p.locator('html')).toHaveAttribute('data-theme','dark');
  await expect.poll(()=>p.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgb(18, 16, 18)');
  assert.ok(await p.locator('img').evaluateAll(images=>images.every(i=>!getComputedStyle(i).filter.includes('invert'))));
  if(['lectura','postres','gorros'].includes(file)){
   await expect(p.locator('.reading-links')).toHaveCount(0);
   const controls=await p.locator('header button').evaluateAll(es=>es.map(e=>({label:e.getAttribute('aria-label'),x:e.getBoundingClientRect().x})));
   assert.equal(controls[0].label,'Perfil');assert.match(controls[1].label,/^Carrito/);assert.equal(controls[2].label,'Activar modo claro');assert.equal(controls[3].label,'Menú');
   assert.ok(controls[3].x>controls[2].x&&controls[0].x<controls[1].x);
   await p.evaluate(()=>scrollTo(0,500));assert.equal(Math.round((await p.locator('header').boundingBox()).y),0);
   await p.locator('#menu-toggle').click();
   await expect(p.locator('.menu-group')).toHaveCount(4);
   await expect(p.locator('.main-menu [aria-current=page]')).toHaveCount(1);
   for(const text of ['ABOUT','TERMS','PRIVACY','CONTACTO'])await expect(p.locator('.main-menu')).toContainText(text);
   // Se espera a que termine el desplazamiento lateral antes de medir el borde.
   await expect.poll(async()=>{const b=await p.locator('dialog').boundingBox();return Math.round(b.x+b.width)}).toBe(width);
   await p.screenshot({path:`test-results/media/menu-${file}-oscuro-${width}.png`,fullPage:true,animations:'disabled'});
   await p.keyboard.press('Escape');await expect(p.locator('#menu-toggle')).toBeFocused();
  }else await expect(p.locator('#menu-toggle')).toHaveCount(0);
  if(file!=='404'){
   for(const control of await p.locator('footer [data-footer]').all()){
    assert.equal(await control.evaluate(e=>getComputedStyle(e).textDecorationLine),'none');
    await control.focus();assert.equal(await control.evaluate(e=>getComputedStyle(e).textDecorationLine),'none');
    if(width===1440){await control.hover();assert.equal(await control.evaluate(e=>getComputedStyle(e).textDecorationLine),'none')}
   }
  }
  await p.screenshot({path:`test-results/media/${file}-oscuro-${width}.png`,fullPage:true,animations:'disabled'});
 }
 await p.goto(base+'lectura.html');
 for(const [label,route]of [['Términos y condiciones (TERMS)','info/1'],['Política de privacidad (PRIVACY)','info/2'],['Mi cuenta','login'],['Carrito de compras','carrito'],configured?['Mis pedidos','login']:['Mis pedidos de prueba','pedidos-prueba']]){
  await p.locator('#menu-toggle').click();await p.locator('.main-menu').getByRole('button',{name:label,exact:true}).click();
  await expect(p.locator('dialog')).not.toHaveClass(/menu-panel/);await expect(p).toHaveURL(new RegExp('#'+route+'$'));
  await expect(p.locator('#panel h2')).not.toBeEmpty();await p.keyboard.press('Escape');
 }
 await p.locator('#menu-toggle').click();await p.locator('.main-menu').getByRole('link',{name:'Inicio',exact:true}).click();
 await expect(p.locator('.entrance-links a')).toHaveCount(3);await p.goto(base+'lectura.html');
 for(const route of ['producto/2','carrito','compra','login','register','recover','perfil','pedidos-prueba','confirmacion']){
  await p.goto(base+'lectura.html#'+route);await expect(p.locator('dialog')).toBeVisible();
  await expect.poll(()=>p.locator('dialog').evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgb(35, 28, 32)');
  for(const input of await p.locator('#panel input').all())assert.equal(await input.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(26, 21, 24)');
 }
 for(const section of ['mochis','taiyaki','dorayaki','dango','bebidas','promociones','combos']){
  await p.goto(base+'postres.html?seccion='+section);await expect(p.locator('#catalog')).not.toBeEmpty();
  await expect(p.locator('html')).toHaveAttribute('data-theme','dark');
 }
 await p.goto(base+'lectura.html');
 for(const label of ['TERMS','PRIVACY']){
  const control=p.getByRole('button',{name:label,exact:true});await control.click();
  await expect(control).toHaveAttribute('aria-current','page');
  await expect.poll(()=>p.locator('dialog').evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgb(35, 28, 32)');
  await p.keyboard.press('Escape');await expect(control).toBeFocused();
 }
 await p.locator('#menu-toggle').click();await expect(p.locator('[data-theme-toggle]')).toHaveCount(2);
 for(const toggle of await p.locator('[data-theme-toggle]').all())await expect(toggle).toHaveAttribute('aria-pressed','true');
 await p.locator('[data-motion-toggle]').click();
 await expect(p.locator('html')).toHaveAttribute('data-motion','reduced');
 await p.keyboard.press('Escape');await p.locator('.header-brand').click();
 await expect(p.locator('html')).toHaveAttribute('data-motion','reduced');
 await expect(p.locator('video')).not.toHaveAttribute('src',/./);
 await expect(p.locator('.entrance-brand img')).toBeVisible();
 await p.getByRole('link',{name:'Lecturas',exact:true}).click();await p.goto(base+'lectura.html#preferencias');
 await expect(p.locator('#panel h2')).toHaveText('Preferencias');
 await p.locator('#panel [data-motion-toggle]').click();await p.keyboard.press('Escape');
 await p.locator('.header-brand').click();
 try{await expect.poll(()=>p.locator('video').evaluate(v=>v.currentTime),{timeout:20000}).toBeGreaterThan(.1)}catch(error){console.log('Estado del video tras reactivar:',await p.evaluate(()=>({motion:document.documentElement.dataset.motion,hidden:document.hidden,connection:navigator.connection?.effectiveType,saveData:navigator.connection?.saveData,src:document.querySelector('video').src,paused:document.querySelector('video').paused,ready:document.querySelector('video').readyState,error:document.querySelector('video').error?.message})));throw error}
 await p.reload();await expect(p.locator('html')).toHaveAttribute('data-theme','dark');
 const browser=p.context().browser();
 for(const scenario of ['sistema-oscuro','movimiento-reducido','ahorro-datos','autoplay-bloqueado']){
  const c=await browser.newContext({viewport:{width,height},colorScheme:scenario==='sistema-oscuro'?'dark':'light',reducedMotion:scenario==='movimiento-reducido'?'reduce':'no-preference'});
  if(scenario==='ahorro-datos')await c.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true,addEventListener(){}}}));
  if(scenario==='autoplay-bloqueado')await c.addInitScript(()=>HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('Bloqueado para la prueba','NotAllowedError'))});
  const q=await c.newPage();await q.goto(base);await expect(q.locator('.entrance-links a')).toHaveCount(3);
  if(scenario==='sistema-oscuro'){
   await expect(q.locator('html')).toHaveAttribute('data-theme','dark');await q.locator('[data-theme-toggle]').click();
   await q.goto(base+'404.html');await expect(q.locator('html')).toHaveAttribute('data-theme','light');
  }else{
   await expect(q.locator('video')).not.toHaveClass(/is-playing/);
   if(scenario==='movimiento-reducido'){await expect(q.locator('.entrance-media picture img')).toBeVisible();await expect(q.locator('.manga-sheets')).toBeHidden()}
   else{await expect(q.locator('.manga-sheets')).toBeVisible();await expect.poll(()=>q.locator('.manga-leaf').first().evaluate(el=>el.getAnimations()[0]?.playState)).toBe('running')}
   if(scenario!=='autoplay-bloqueado')await expect(q.locator('video')).not.toHaveAttribute('src',/./);
  }
  await c.close();
 }
 await writeFile(`test-results/media/resultados-${width}.json`,JSON.stringify({width,height,media,autoplay:'OK',loop:'OK',drawer:'Derecha; cuatro grupos; Escape y foco OK',theme:'Todas las páginas; persistencia y preferencia del dispositivo OK',motion:'Preferencia guardada, sistema reducido y ahorro de datos OK',fallback:'Reproducción bloqueada: imagen estática sin Play'},null,2));
}
