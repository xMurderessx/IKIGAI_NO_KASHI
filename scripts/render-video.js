import {spawnSync} from 'node:child_process';
import {mkdir,stat,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const ffmpeg=process.env.FFMPEG_PATH||'.tools/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const inputs=[process.argv[2]||'.tools/media/manga_horizontal.mp4',process.argv[3]||'.tools/media/manga_vertical.mp4'];
await mkdir('public/inicio/videos',{recursive:true});await mkdir('public/inicio/img',{recursive:true});
const probe=file=>{const r=spawnSync(ffmpeg,['-hide_banner','-i',file],{windowsHide:true,encoding:'utf8'});const d=r.stderr.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);if(!d)throw Error('No se pudo leer '+file);return Number(d[1])*3600+Number(d[2])*60+Number(d[3])};
const outputs=[];
for(const [index,name,width,height,crf]of [[0,'manga-desktop',1280,720,25],[1,'manga-mobile',540,960,26]]){
 const source=inputs[index],duration=Math.min(8,Math.floor((probe(source)-.5)*24)/24);
 if(duration<7)throw Error('El original debe durar al menos 7,5 segundos');
 // Se enlaza la cola con la cabecera, sin invertir el movimiento natural del papel.
 const filter='[0:v]split=3[body][tail][head];[body]trim=start=0.5:end='+duration+',setpts=PTS-STARTPTS[body];[tail]trim=start='+duration+':end='+(duration+.5)+',setpts=PTS-STARTPTS[tail];[head]trim=start=0:end=0.5,setpts=PTS-STARTPTS[head];[tail][head]blend=all_expr=A*(1-T/0.5)+B*(T/0.5)[join];[body][join]concat=n=2:v=1:a=0,setpts=PTS*'+(8/duration)+',scale='+width+':'+height+':force_original_aspect_ratio=increase,crop='+width+':'+height+',setsar=1,fps=24,hue=s=0.3,colorbalance=rh=0.025:bh=-0.035,eq=brightness=-0.025[out]';
 const file='public/inicio/videos/'+name+'.mp4';
 const args=['-y','-hide_banner','-loglevel','error','-i',source,'-filter_complex',filter,'-map','[out]','-an','-c:v','libx264','-preset','slow','-crf',String(crf),'-pix_fmt','yuv420p','-movflags','+faststart',file];
 if(spawnSync(ffmpeg,args,{windowsHide:true,stdio:'inherit'}).status!==0)throw Error('No se pudo renderizar '+file);
 const png='.tools/media/'+name+'-poster.png';
 if(spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-ss','0.25','-i',file,'-frames:v','1',png],{windowsHide:true,stdio:'inherit'}).status!==0)throw Error('No se pudo extraer el poster');
 await sharp(png).resize({width:index===0?1280:512}).webp({quality:76}).toFile('public/inicio/img/'+name+'.webp');
 outputs.push({file,width,height,duration:probe(file),fps:24,codec:'H.264',audio:false,bytes:(await stat(file)).size});
}
await writeFile('public/inicio/videos/metadata.json',JSON.stringify({origin:'Canva, dos animaciones manga originales para IKIGAI NO KASHI',outputs,loop:'Fundido temporal de 0,5 s; papel en movimiento natural, sin audio'},null,2));console.log(outputs);
