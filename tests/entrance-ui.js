import {expect} from '@playwright/test';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
export async function verifyEntranceUI(browser,base){
 const folder='test-results/portada-hojas';await mkdir(folder,{recursive:true});const results=[];
 const sizes=[[320,568],[360,800],[390,844],[430,932],[768,1024],[1366,768],[1440,900],[1920,1080],[844,390],[720,450]];
 for(const [width,height]of sizes){
  const c=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference',colorScheme:'light'}),p=await c.newPage();
  try{
   await p.goto(base,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);await p.locator('.manga-paper').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));await expect(p.locator('.manga-leaf')).toHaveCount(8);await expect(p.locator('body button')).toHaveCount(1);await expect(p.locator('body a')).toHaveCount(3);
   await expect(p.locator('.entrance-links a')).toHaveText(['Lecturas','Postres','Gorros']);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const rects=await p.locator('.entrance-links a').evaluateAll(es=>es.map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,w:r.width,h:r.height,radius:parseFloat(s.borderRadius)}}));
   for(const r of rects){assert.ok(r.x>=19&&r.x+r.w<=width-19);assert.ok(r.y>=0&&r.y+r.h<=height);assert.ok(r.radius>=r.h/2);assert.ok(Math.abs(r.w-rects[0].w)<.01);assert.ok(Math.abs(r.h-rects[0].h)<.01)}
   const motion=await p.locator('.manga-leaf').evaluateAll(es=>es.map(el=>({state:el.getAnimations()[0]?.playState,duration:getComputedStyle(el).animationDuration,delay:getComputedStyle(el).animationDelay,transform:getComputedStyle(el).transform})));
   assert.ok(motion.every(x=>x.state==='running'&&parseFloat(x.duration)>=8&&parseFloat(x.duration)<=18&&parseFloat(x.delay)<0));assert.ok(new Set(motion.map(x=>x.transform)).size>4);
   if([390,844,1440].includes(width)){
    await expect(p.locator('.brand-loader')).toHaveCount(0);await p.screenshot({path:`${folder}/inicio-${width}.png`,fullPage:true});await p.locator('[data-theme-toggle]').click();await expect(p.locator('html')).toHaveAttribute('data-theme','dark');await p.screenshot({path:`${folder}/inicio-oscuro-${width}.png`,fullPage:true});await p.locator('[data-theme-toggle]').click();
   }
   if(width===1440){
    const a=p.locator('.entrance-links a').first();await a.hover();await p.waitForTimeout(300);assert.equal(await a.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(120, 6, 6)');assert.ok(await a.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a)>1.035);
    await a.evaluate(el=>el.addEventListener('click',event=>event.preventDefault(),{once:true}));await p.mouse.down();await p.waitForTimeout(300);assert.equal(await a.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(204, 0, 0)');assert.ok(await a.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a)<.975);await p.mouse.up();await p.mouse.move(0,0);
   }
   // Los enlaces siguen siendo HTML reales, y cada logo interior regresa a la portada.
   for(const [name,file]of [['Lecturas','lectura'],['Postres','postres'],['Gorros','gorros']]){await p.getByRole('link',{name,exact:true}).click();await expect(p).toHaveURL(new RegExp(file+'\\.html'));await p.locator('header .header-brand').click();await expect(p.locator('.manga-leaf')).toHaveCount(8)}
   results.push({width,height,layout:'Sin desbordamiento ni botones recortados',pills:rects,animation:'Ocho hojas, tiempos y fases distintos',navigation:'Tres apartados y regreso por logo aprobados'});
  }finally{await c.close()}
 }
 for(const kind of ['autoplay-bloqueado','mp4-lento','sin-javascript','preferencia-antigua-invalida','decodificador-congelado','movimiento-reducido']){
  const c=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:kind!=='sin-javascript',reducedMotion:kind==='movimiento-reducido'?'reduce':'no-preference'}),p=await c.newPage();
  try{
   if(kind==='autoplay-bloqueado')await c.addInitScript(()=>HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('Bloqueo de prueba','NotAllowedError'))});
   if(kind==='mp4-lento')await c.route('**/*.mp4*',async route=>{await new Promise(resolve=>setTimeout(resolve,5000));try{await route.abort()}catch{}});
   if(kind==='preferencia-antigua-invalida')await c.addInitScript(()=>localStorage.setItem('ikigai-motion','valor-antiguo-invalido'));
   await p.goto(base,{waitUntil:'domcontentloaded'});await expect(p.locator('.entrance-links a')).toHaveCount(3);
   if(kind==='decodificador-congelado'){await expect(p.locator('video')).toHaveClass(/is-playing/,{timeout:20000});await p.locator('video').evaluate(video=>Object.defineProperty(video,'currentTime',{configurable:true,get:()=>5}));await expect.poll(()=>p.locator('video').getAttribute('data-video-state'),{timeout:10000}).toBe('stalled');await expect(p.locator('.entrance-media')).not.toHaveClass(/is-playing/)}
   if(kind==='movimiento-reducido'){await expect(p.locator('.manga-sheets')).toBeHidden();assert.equal(await p.locator('.manga-leaf').evaluateAll(es=>es.flatMap(el=>el.getAnimations()).length),0)}
   else{const before=await p.locator('.manga-leaf').evaluateAll(es=>es.map(el=>getComputedStyle(el).transform));await p.waitForTimeout(1200);const after=await p.locator('.manga-leaf').evaluateAll(es=>es.map(el=>getComputedStyle(el).transform));assert.ok(after.every((x,i)=>x!==before[i]));}
   results.push({scenario:kind,status:'APROBADO'});
  }finally{await c.close()}
 }
 await writeFile(folder+'/interfaz.json',JSON.stringify({base,results},null,2));console.log('Portada: diez tamaños/orientaciones, botones, navegación y seis modos de carga aprobados.');
}
