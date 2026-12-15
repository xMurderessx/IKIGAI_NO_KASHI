import {chromium} from '@playwright/test';
import {build} from 'esbuild';
import {createServer} from 'node:http';
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import sharp from 'sharp';
const ffmpeg=process.env.FFMPEG_PATH||(process.platform==='win32'?'.tools/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe':'ffmpeg');
const folder='.tools/manga-loop';await mkdir(folder,{recursive:true});
await build({entryPoints:['scripts/video/manga-scene.js'],bundle:true,format:'iife',outfile:folder+'/scene.js'});
const js=await readFile(folder+'/scene.js');
const server=createServer((req,res)=>{res.setHeader('Content-Type',req.url==='/scene.js'?'text/javascript':'text/html');res.end(req.url==='/scene.js'?js:'<!doctype html><style>body{margin:0;background:#000}canvas{display:block}</style><body><script src="/scene.js"></script></body>')});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium'),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const outputs=[];
try{
 for(const [name,width,height,crf]of [['manga-desktop',1280,720,25],['manga-mobile',540,960,26]]){
  const p=await browser.newPage({viewport:{width,height}});p.on('pageerror',error=>console.error('Escena:',error.message));p.on('console',message=>{if(message.type()==='error')console.error(message.text())});await p.goto(`http://127.0.0.1:${server.address().port}/?width=${width}&height=${height}`);await p.waitForFunction(()=>window.mangaReady);
  const frame=async time=>Buffer.from(await p.evaluate(t=>{window.renderManga(t);return window.mangaCanvas.toDataURL('image/png').split(',')[1]},time),'base64');
  const initial=await frame(0),end=await frame(12);if(!initial.equals(end))throw Error('El estado de fin de ciclo no coincide con el inicial');
  await sharp(initial).webp({quality:80}).toFile(`public/inicio/img/${name}.webp`);
  const file=`public/inicio/videos/${name}.mp4`,encoder=spawn(ffmpeg,['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','png','-framerate','24','-i','pipe:0','-an','-c:v','libx264','-profile:v','baseline','-level:v','3.1','-bf','0','-g','48','-keyint_min','48','-sc_threshold','0','-preset','slow','-crf',String(crf),'-pix_fmt','yuv420p','-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','inherit','inherit']});
  let failed=null;encoder.stdin.on('error',e=>failed=e);const completion=new Promise(resolve=>encoder.once('exit',resolve));
  for(let i=0;i<288;i++){const png=i===0?initial:await frame(i/24);if(failed)throw failed;if(!encoder.stdin.write(png))await once(encoder.stdin,'drain');if(i%48===0)console.log(name,`${i}/288 fotogramas`)}
  encoder.stdin.end();if(await completion!==0)throw Error('Error del codificador H.264');
  outputs.push({file,width,height,duration:12,fps:24,frames:288,codec:'H.264',audio:false,bytes:(await stat(file)).size,loopEndpoint:'Fotogramas renderizados de t=0 y t=12 idénticos; movimiento periódico, sin fundidos ni inversión del video'});await p.close();
 }
 await writeFile('public/inicio/videos/metadata.json',JSON.stringify({origin:'Escena 3D e ilustraciones originales generadas mediante código local',script:'scripts/render-manga-loop.js',outputs},null,2));console.log(outputs);
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
