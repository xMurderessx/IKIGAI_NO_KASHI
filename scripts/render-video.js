import {spawnSync} from 'node:child_process';
import {mkdir,stat,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const ffmpeg=process.env.FFMPEG_PATH||'.tools/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const source=process.argv[2]||'.tools/media/tokio-original.mp4';
await mkdir('public/inicio/videos',{recursive:true});await mkdir('public/inicio/img',{recursive:true});
const outputs=[];
for(const [name,width,height,crf]of [['tokio-desktop',1280,720,25],['tokio-mobile',768,432,27]]){
 // Fundido del final con el inicio: el último fotograma enlaza con el primer instante del bucle.
 const filter=`[0:v]split=3[body][tail][head];[body]trim=start=0.5:end=6,setpts=PTS-STARTPTS[body];[tail]trim=start=6:end=6.5,setpts=PTS-STARTPTS[tail];[head]trim=start=0:end=0.5,setpts=PTS-STARTPTS[head];[tail][head]blend=all_expr='A*(1-T/0.5)+B*(T/0.5)'[join];[body][join]concat=n=2:v=1:a=0,scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1,fps=24[out]`;
 const file=`public/inicio/videos/${name}.mp4`;
 const result=spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-i',source,'-filter_complex',filter,'-map','[out]','-an','-c:v','libx264','-preset','slow','-crf',String(crf),'-pix_fmt','yuv420p','-movflags','+faststart',file],{windowsHide:true,stdio:'inherit'});
 if(result.status!==0)throw Error('No se pudo renderizar '+file);
 outputs.push({file,width,height,duration:6,fps:24,codec:'H.264',audio:false,bytes:(await stat(file)).size});
}
const poster='.tools/media/poster.png';
if(spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-ss','0.5','-i',source,'-frames:v','1',poster],{windowsHide:true,stdio:'inherit'}).status!==0)throw Error('No se pudo extraer el poster');
for(const width of [512,1280])await sharp(poster).resize({width}).webp({quality:76}).toFile(`public/inicio/img/tokio-${width}.webp`);
await writeFile('public/inicio/videos/metadata.json',JSON.stringify({origin:'Canva, video generado para IKIGAI NO KASHI',outputs,loop:'Fundido temporal de 0,5 s; bucle de 6 s sin pista de audio'},null,2));
console.log(outputs);
