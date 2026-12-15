import {spawnSync} from 'node:child_process';import {mkdir,writeFile,readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const ffmpeg=process.env.FFMPEG_PATH||(process.platform==='win32'?'.tools/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe':'ffmpeg'),folder=process.env.EVIDENCE_DIR||'docs/videos/manga-continuo';await mkdir(folder,{recursive:true});
const report=JSON.parse(await readFile(process.env.EVIDENCE_REPORT||'test-results/video-continuo/resultados.json','utf8')),evidence=[];
for(const result of report.results){
 const source=result.recording,file=`${folder}/inicio-${result.width}.mp4`;
 const encode=spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-ss','4','-i',source,'-t','16','-an','-c:v','libx264','-profile:v','baseline','-pix_fmt','yuv420p','-preset','slow','-crf','26','-r','24','-movflags','+faststart',file],{windowsHide:true,stdio:'inherit'});assert.equal(encode.status,0);
 // Estas imágenes proceden de la pantalla grabada, no del MP4 decorativo aislado.
 for(const time of [2,10])assert.equal(spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-ss',String(time),'-i',file,'-frames:v','1',`${folder}/pantalla-${result.width}-${time}.png`],{windowsHide:true,stdio:'inherit'}).status,0);
 const decoded=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-i',file,'-vf','fps=1,scale=96:96','-pix_fmt','gray','-f','rawvideo','pipe:1'],{windowsHide:true,maxBuffer:8*1024*1024});assert.equal(decoded.status,0);const size=96*96,data=decoded.stdout,count=data.length/size,differences=[];
 for(let i=1;i<count;i++){let sum=0;for(let j=0;j<size;j++)sum+=Math.abs(data[i*size+j]-data[(i-1)*size+j]);differences.push(sum/size)}assert.equal(count,16);assert.ok(Math.min(...differences)>.05,'La pantalla grabada no cambia');
 evidence.push({width:result.width,file,source:'Grabación real de Playwright, recortada entre los segundos 4 y 20',condition:result.condition||'MP4 permitido',seconds:16,minScreenDifference:Math.min(...differences),meanScreenDifference:differences.reduce((s,n)=>s+n,0)/differences.length,softwareDecode:report.softwareDecode});
}
await writeFile(folder+'/evidencia.json',JSON.stringify({base:report.base,evidence},null,2));console.log(evidence);
