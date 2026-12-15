import {spawnSync} from 'node:child_process';import {writeFile,mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const ffmpeg=process.env.FFMPEG_PATH||(process.platform==='win32'?'.tools/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe':'ffmpeg'),results=[];
for(const name of ['manga-desktop','manga-mobile']){
 const file=`public/inicio/videos/${name}.mp4`,probe=spawnSync(ffmpeg,['-hide_banner','-i',file],{windowsHide:true,encoding:'utf8'}).stderr;
 assert.match(probe,/Duration: 00:00:12\.00/);assert.match(probe,/Video: h264/);assert.match(probe,/24 fps/);assert.doesNotMatch(probe,/Audio:/);
 const decoded=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-i',file,'-vf','scale=160:90','-pix_fmt','gray','-f','rawvideo','pipe:1'],{windowsHide:true,maxBuffer:32*1024*1024});if(decoded.status!==0)throw Error('No se pudo decodificar '+name);
 const size=160*90,data=decoded.stdout,n=data.length/size;assert.equal(n,288);
 const difference=(a,b)=>{let sum=0;for(let j=0;j<size;j++)sum+=Math.abs(data[a*size+j]-data[b*size+j]);return sum/size};
 const deltas=Array.from({length:n-1},(_,i)=>difference(i,i+1)),sorted=[...deltas].sort((a,b)=>a-b),seam=difference(n-1,0),p95=sorted[Math.floor(sorted.length*.95)];
 assert.ok(Math.min(...deltas)>.02,'Hay fotogramas inmóviles');assert.ok(seam<p95*2,'Salto en la unión del ciclo');
 results.push({file,frames:n,fps:24,duration:12,audio:false,minAdjacentDelta:Math.min(...deltas),meanAdjacentDelta:deltas.reduce((s,n)=>s+n,0)/deltas.length,p95AdjacentDelta:p95,seamDelta:seam,seamToP95:seam/p95});
}
await mkdir('test-results/video-continuo',{recursive:true});await writeFile('test-results/video-continuo/fotogramas.json',JSON.stringify({method:'Decodificación de todos los fotogramas H.264; diferencias absolutas en luminancia a 160×90. No mide una conexión Supabase.',results},null,2));console.log(results);
