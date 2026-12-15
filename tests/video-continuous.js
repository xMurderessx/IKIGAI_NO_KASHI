import {chromium,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL,folder='test-results/video-continuo';await mkdir(folder,{recursive:true});
// La GPU del host Windows bloquea el decodificador en headless. La comparación
// independiente con video simple lo reprodujo; se usa decodificación por software
// solo en el proceso de prueba, sin cambiar ajustes del navegador del usuario.
const software=process.platform==='win32';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(software?'msedge':'chromium'),args:software?['--disable-gpu','--disable-accelerated-video-decode']:[]}),results=[];
try{
 for(const [width,height]of [[390,844],[1440,900]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference',recordVideo:{dir:folder,size:{width,height}}}),p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(base,{waitUntil:'domcontentloaded'});
  const v=p.locator('video');await expect(v).toHaveClass(/is-playing/,{timeout:30000});await expect.poll(()=>v.evaluate(el=>getComputedStyle(el).visibility)).toBe('visible');
  await expect(p.locator('.entrance-links a')).toHaveCount(3);await expect(p.locator('#menu-toggle')).toHaveCount(0);assert.equal(await v.evaluate(el=>el.controls),false);
  await v.evaluate(el=>{
   window.videoEvidence={loops:0,frames:0,last:el.currentTime};
   const frame=(_,meta)=>{const s=window.videoEvidence;s.frames++;if(el.currentTime<s.last-3)s.loops++;s.last=el.currentTime;s.mediaTime=meta.mediaTime;el.requestVideoFrameCallback(frame)};el.requestVideoFrameCallback(frame);
  });
  const fixed=await p.locator('.entrance-brand,.entrance-links').evaluateAll(es=>es.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})),started=Date.now(),samples=[];
  // Tiempo real, sin acelerar ni cambiar currentTime: algo más de cinco ciclos completos.
  while(Date.now()-started<64000){
   await p.waitForTimeout(2000);const sample=await v.evaluate(el=>({time:el.currentTime,paused:el.paused,opacity:getComputedStyle(el).opacity,visibility:getComputedStyle(el).visibility,posterVisibility:getComputedStyle(document.querySelector('.entrance-media picture')).visibility,state:el.dataset.videoState}));
   assert.equal(sample.paused,false);assert.equal(sample.opacity,'1');assert.equal(sample.visibility,'visible');assert.equal(sample.posterVisibility,'hidden');assert.equal(sample.state,'playing');samples.push({...sample,wallSeconds:(Date.now()-started)/1000});
   // La grabación del compositor se analiza después; leer píxeles de GPU en vivo
   // puede bloquear el renderizado de Edge y alterar precisamente lo que se mide.
   if(samples.length%5===0)console.log(`${width}px: ${Math.round((Date.now()-started)/1000)} s de reproducción real`);
  }
  const stats=await v.evaluate(el=>({...window.videoEvidence,duration:el.duration,width:el.videoWidth,height:el.videoHeight,muted:el.muted,loop:el.loop,inline:el.playsInline,src:el.currentSrc}));await writeFile(`${folder}/observacion-${width}.json`,JSON.stringify({stats,samples},null,2));console.log(width,JSON.stringify(stats));assert.ok(stats.duration>=10&&stats.duration<=15);assert.ok(stats.frames>300);assert.ok(stats.loops>=4);assert.ok(stats.muted&&stats.loop&&stats.inline);
  assert.deepEqual(await p.locator('.entrance-brand,.entrance-links').evaluateAll(es=>es.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})),fixed);
  // La clase se recupera aunque desaparezca después del evento playing inicial.
  await v.evaluate(el=>el.classList.remove('is-playing'));await expect(v).toHaveClass(/is-playing/);
  // Visibility API controlada: pausa y reanudación sin un botón de reproducción.
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});await expect.poll(()=>v.evaluate(el=>el.paused)).toBe(true);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'))});await expect.poll(()=>v.evaluate(el=>el.paused)).toBe(false);
  await p.getByRole('link',{name:'Lecturas',exact:true}).click();await p.goBack({waitUntil:'domcontentloaded'});await expect(p.locator('video')).toHaveClass(/is-playing/,{timeout:30000});
  assert.deepEqual(errors,[]);const elapsed=Date.now()-started,record=p.video();await context.close();const recording=`${folder}/grabacion-${width}.webm`;await record.saveAs(recording);
  results.push({width,height,secondsObserved:elapsed/1000,observationSeconds:samples.at(-1).wallSeconds,samples,stats,foreground:'Logo y enlaces sin cambios de posición',resume:'Visibility API controlada y regreso mediante Atrás aprobados',recording,errors});
 }
 await writeFile(folder+'/resultados.json',JSON.stringify({base,softwareDecode:software,method:'64 segundos reales por tamaño; currentTime, fotogramas del compositor, opacidad y grabación del navegador. Píxeles de la grabación analizados después.',results},null,2));
 console.log('Móvil y PC: más de 60 segundos, varios ciclos y movimiento visible aprobados.');
}finally{await browser.close()}
