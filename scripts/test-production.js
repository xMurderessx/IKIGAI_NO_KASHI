import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit',windowsHide:true});
const url='http://127.0.0.1:4175/IKIGAI_NO_KASHI/';
try{
 let ready=false;
 for(let i=0;i<40;i++){try{if((await fetch(url)).ok){ready=true;break}}catch{}await setTimeout(250)}
 if(!ready)throw new Error('No se pudo iniciar la compilación para las pruebas');
 const test=spawn(process.execPath,['tests/browser.js'],{stdio:'inherit',windowsHide:true,env:{...process.env,TEST_URL:url}});
 process.exitCode=await new Promise(resolve=>test.on('exit',code=>resolve(code??1)));
}finally{server.kill()}
