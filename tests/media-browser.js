import {expect} from '@playwright/test';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
export async function verifyMedia(p,{base,width,height}){
 if(![390,1440].includes(width))return;
 await mkdir('test-results/media',{recursive:true});await p.goto(base);
 const hamburger=await p.locator('#entrance-menu').boundingBox(),moon=await p.locator('.entrance-moon').boundingBox();assert.ok(hamburger.x<50&&moon.x+moon.width>width-50,'Controles en las esquinas de la portada');
 const video=p.locator('#entrance-video');await expect.poll(()=>video.evaluate(v=>v.readyState),{timeout:15000}).toBeGreaterThanOrEqual(2);
 await expect.poll(()=>video.evaluate(v=>v.currentTime),{timeout:10000}).toBeGreaterThan(.1);
 assert.ok(Math.abs(await video.evaluate(v=>v.duration)-6)<.1);assert.equal(await video.evaluate(v=>v.muted&&v.loop&&v.playsInline),true);
 assert.ok((await video.evaluate(v=>v.currentSrc)).includes(width===390?'tokio-mobile':'tokio-desktop'));
 const first=await video.evaluate(v=>v.currentTime);await p.waitForTimeout(400);assert.notEqual(await video.evaluate(v=>v.currentTime),first);
 await p.screenshot({path:`test-results/media/inicio-video-${width}.png`,fullPage:true,animations:'disabled'});
 await p.getByRole('button',{name:'Pausar fondo animado',exact:true}).click();await expect.poll(()=>video.evaluate(v=>v.paused)).toBe(true);await p.reload();await expect(p.locator('#entrance-video')).not.toHaveAttribute('src',/mp4/);
 await p.getByRole('button',{name:'Reproducir fondo animado',exact:true}).click();await expect.poll(()=>video.evaluate(v=>v.paused)).toBe(false);
 await video.evaluate(v=>v.currentTime=v.duration-.2);await expect.poll(()=>video.evaluate(v=>v.currentTime),{timeout:5000}).toBeLessThan(1);
 const playback=await video.evaluate(v=>({duration:v.duration,source:v.currentSrc,quality:v.getVideoPlaybackQuality?.().toJSON?.()||{frames:v.getVideoPlaybackQuality?.().totalVideoFrames,dropped:v.getVideoPlaybackQuality?.().droppedVideoFrames}}));
 await p.getByRole('button',{name:'Activar modo oscuro',exact:true}).click();await expect(p.locator('html')).toHaveAttribute('data-theme','dark');await expect(p.locator('[data-theme-icon] circle')).toHaveCount(1);
 await p.locator('#entrance-menu').click();await expect(p.locator('#entrance-dialog .main-menu a')).toHaveCount(7);await p.screenshot({path:`test-results/media/menu-portada-${width}.png`,fullPage:true,animations:'disabled'});await p.keyboard.press('Escape');await expect(p.locator('#entrance-menu')).toBeFocused();
 for(const [label,file]of [['Postres','postres'],['Mangas / Lectura','lectura'],['Gorros','gorros'],['Sobre nosotros','sobre-nosotros'],['Carrito','carrito'],['Mi cuenta','perfil'],['Contacto','contacto']]){
  await p.locator('#entrance-menu').click();await p.locator('#entrance-dialog').getByRole('link',{name:label,exact:true}).click();
  if(['carrito','perfil'].includes(file))await expect(p.locator('#panel h2')).not.toBeEmpty();else if(file==='contacto')await expect(p.locator('#contacto')).toBeVisible();else await expect(p).toHaveURL(new RegExp(file+'\\.html'));
  await expect(p.locator('html')).toHaveAttribute('data-theme','dark');
  if(['lectura','postres','gorros','sobre-nosotros'].includes(file)){await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(async i=>{i.loading='eager';await i.decode()}))});await p.screenshot({path:`test-results/media/${file}-oscuro-${width}.png`,fullPage:true,animations:'disabled'})}
  await p.goto(base);
 }
 await p.getByRole('button',{name:'Activar modo claro',exact:true}).click();await expect(p.locator('[data-theme-icon] circle')).toHaveCount(0);
 const browser=p.context().browser();
 for(const mode of ['reduced','saveData','blocked']){
  const c=await browser.newContext({viewport:{width,height},reducedMotion:mode==='reduced'?'reduce':'no-preference'});
  if(mode==='saveData')await c.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true,addEventListener(){}}}));
  if(mode==='blocked')await c.route('**/*.mp4',r=>r.abort());
  const q=await c.newPage(),requests=[];q.on('request',r=>{if(r.url().includes('.mp4'))requests.push(r.url())});await q.goto(base);await expect(q.locator('.entrance-links a')).toHaveCount(3);await q.waitForTimeout(700);
  if(mode!=='blocked')assert.equal(requests.length,0);await expect(q.locator('.entrance-media picture img')).toBeVisible();await c.close();
 }
 await writeFile(`test-results/media/resultados-${width}.json`,JSON.stringify({width,height,playback,loop:'OK',pauseResume:'OK',homeMenuSevenLinks:'OK',themePersistence:'OK',reducedMotion:'Sin descarga MP4',saveData:'Sin descarga MP4',blockedVideo:'Imagen y enlaces accesibles'},null,2));
}
