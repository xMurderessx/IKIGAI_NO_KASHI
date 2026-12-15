import {mkdir,writeFile,access} from 'node:fs/promises';
import {resolve} from 'node:path';import {spawn} from 'node:child_process';
// Perfil exclusivo y privado: no cambia la configuración global de otros proyectos.
const home=resolve('.auth/supabase'),profile=resolve(home,'ikigai.yaml');await mkdir(home,{recursive:true});
try{await access(profile)}catch{await writeFile(profile,'name: ikigai-no-kashi\napi_url: https://api.supabase.com\ndashboard_url: https://supabase.com/dashboard\nproject_host: supabase.co\n')}
const args=['login','--profile',profile,'--name','IKIGAI-NO-KASHI-Codex','--agent','no'];
let cli=resolve('.tools/supabase/node_modules/supabase/dist/supabase.js');
try{await access(cli)}catch{cli=null}
if(!cli&&!process.env.npm_execpath)throw Error('Ejecuta este asistente con npm run auth:supabase.');
console.log('Autoriza IKIGAI-NO-KASHI-Codex en el navegador. Introduce el código únicamente en ESTA terminal; nunca por chat.');
const child=spawn(process.execPath,cli?[cli,...args]:[process.env.npm_execpath,'exec','--yes','--package=supabase@3.6.0','--','supabase',...args],{stdio:'inherit',windowsHide:true,env:{...process.env,SUPABASE_HOME:home}});
const code=await new Promise((resolve,reject)=>{child.once('exit',resolve);child.once('error',reject)});
if(code===0){await writeFile(resolve(home,'login-completado.txt'),'Autorización completada');console.log('Acceso autorizado. Aún hay que verificar/crear el proyecto exclusivo y configurar la aplicación.')}process.exitCode=code??1;
