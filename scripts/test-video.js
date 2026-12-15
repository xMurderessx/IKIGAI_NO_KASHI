import {spawn} from 'node:child_process';
import {setTimeout} from 'node:timers/promises';
const provided=process.env.TEST_URL,url=provided||'http://127.0.0.1:4176/IKIGAI_NO_KASHI/';
const server=provided?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4176','--strictPort'],{windowsHide:true,stdio:'inherit'});
try{
 let ready=false;for(let i=0;i<40;i++){try{if((await fetch(url)).ok){ready=true;break}}catch{}await setTimeout(250)}if(!ready)throw Error('La versión que se probará no está disponible.');
 const test=spawn(process.execPath,['tests/video-continuous.js'],{windowsHide:true,stdio:'inherit',env:{...process.env,TEST_URL:url}});process.exitCode=await new Promise(resolve=>test.once('exit',code=>resolve(code??1)));
}finally{server?.kill()}
