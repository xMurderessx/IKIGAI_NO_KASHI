import {chromium,expect} from '@playwright/test';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';import {verifyEntranceUI} from './entrance-ui.js';
const base=process.env.TEST_URL,folder='test-results/portada-hojas';await mkdir(folder,{recursive:true});
const software=process.platform==='win32',browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(software?'msedge':'chromium'),args:software?['--disable-gpu','--disable-accelerated-video-decode']:[]}),results=[];
try{
 if(process.env.HOME_UI_ONLY==='true'){await verifyEntranceUI(browser,base)}else{
 for(const [width,height]of [[390,844],[1440,900]]){
  const c=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference',recordVideo:{dir:folder,size:{width,height}}}),p=await c.newPage(),errors=[];
  try{
   // El MP4 falla deliberadamente durante TODA la prueba: no puede aportar movimiento.
   await c.route('**/*.mp4*',route=>route.abort());p.on('pageerror',error=>errors.push(error.message));await p.goto(base,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);
   await expect(p.locator('.manga-leaf')).toHaveCount(8);await expect(p.locator('.entrance-media')).not.toHaveClass(/is-playing/);
   const state=()=>p.locator('.manga-leaf').evaluateAll(es=>es.map(el=>{const a=el.getAnimations()[0],t=a.effect.getComputedTiming(),r=el.getBoundingClientRect();return {time:a.currentTime,state:a.playState,iteration:t.currentIteration,transform:getComputedStyle(el).transform,visible:getComputedStyle(el).opacity!=='0'&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}}));
   const fixed=await p.locator('.entrance-brand,.entrance-links').evaluateAll(es=>es.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})),initial=await state(),started=Date.now(),samples=[];let prior=initial;
   while(Date.now()-started<64000){await p.waitForTimeout(2000);const current=await state();assert.ok(current.every((v,i)=>v.state==='running'&&v.time>prior[i].time&&v.transform!==prior[i].transform));assert.ok(current.some(v=>v.visible));samples.push({seconds:(Date.now()-started)/1000,leaves:current});prior=current;if(samples.length%5===0)console.log(`${width}px: ${Math.round((Date.now()-started)/1000)} s de hojas CSS con MP4 bloqueado`)}
   assert.ok(prior.every((v,i)=>v.time-initial[i].time>=60000&&v.iteration-initial[i].iteration>=3));assert.deepEqual(await p.locator('.entrance-brand,.entrance-links').evaluateAll(es=>es.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})),fixed);
   // Ocultar la pestaña no reinicia ni deja en pausa las hojas al volver.
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});await expect(p.locator('.manga-sheets')).toHaveClass(/is-suspended/);await p.waitForTimeout(100);const paused=await state();await p.waitForTimeout(300);const still=await state();assert.ok(still.every((v,i)=>v.time===paused[i].time));
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(400);assert.ok((await state()).every((v,i)=>v.state==='running'&&v.time>still[i].time));
   await p.setViewportSize({width:height,height:width});await p.waitForTimeout(400);assert.ok((await state()).every(v=>v.state==='running'));await p.setViewportSize({width,height});
   await p.getByRole('link',{name:'Lecturas',exact:true}).click();await p.goBack({waitUntil:'domcontentloaded'});await expect(p.locator('.manga-leaf')).toHaveCount(8);await p.waitForTimeout(300);assert.ok((await state()).every(v=>v.state==='running'));assert.deepEqual(errors,[]);
   const record=p.video();await c.close();const recording=`${folder}/css-sin-mp4-${width}.webm`;await record.saveAs(recording);results.push({width,height,condition:'MP4 abortado durante toda la prueba',seconds:samples.at(-1).seconds,initial,samples,loopsPassed:prior.map((v,i)=>v.iteration-initial[i].iteration),resume:'Visibilidad, orientación y Atrás aprobados',recording,errors});
  }finally{await c.close()}
 }
 await writeFile(folder+'/continuidad.json',JSON.stringify({base,softwareDecode:software,method:'64 segundos reales por tamaño, sin video; transformaciones, reloj de cada animación, vueltas y grabación de pantalla',results},null,2));console.log('CSS sin MP4: continuidad móvil/PC y reanudación aprobadas.');
 await verifyEntranceUI(browser,base);
 }
}finally{await browser.close()}
