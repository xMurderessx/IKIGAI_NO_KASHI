import {loadEnv} from 'vite';
const config={...loadEnv(process.argv[2]||'development',process.cwd(),''),...process.env};
const names=['VITE_SUPABASE_URL','VITE_SUPABASE_PUBLISHABLE_KEY','VITE_SUPABASE_PROJECT_REF'];
const missing=names.filter(name=>!config[name]);
console.log('Configuración IKIGAI:',Object.fromEntries([...names,'IKIGAI_REQUIRE_SUPABASE'].map(name=>[name,config[name]?'presente':'ausente'])));
console.log('La compilación exige Supabase:',config.IKIGAI_REQUIRE_SUPABASE==='true');
if(missing.length){console.error('Faltan '+missing.join(', ')+'. Completa .env con el proyecto exclusivo y añade los mismos valores en GitHub → Settings → Secrets and variables → Actions → Variables. No uses credenciales de Burgerhaus.');process.exitCode=2}
else{
 try{
  const endpoint=new URL(config.VITE_SUPABASE_URL),key=config.VITE_SUPABASE_PUBLISHABLE_KEY;
  if(endpoint.protocol!=='https:'||endpoint.hostname!==config.VITE_SUPABASE_PROJECT_REF+'.supabase.co')throw Error('URL y project ref no corresponden al mismo proyecto.');
  const publicKey=key.startsWith('sb_publishable_')||key.startsWith('eyJ')&&JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role==='anon';if(!publicKey)throw Error('Solo se admiten claves públicas publishable o anon.');
  const response=await fetch(new URL('/auth/v1/settings',endpoint),{headers:{apikey:key},signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Auth devolvió HTTP '+response.status);
  const settings=await response.json();console.log({authReachable:true,email:settings.external?.email,signupDisabled:settings.disable_signup,emailAutoConfirm:settings.mailer_autoconfirm});
  if(settings.disable_signup||!settings.external?.email)throw Error('Activa Email/Password y el registro en Authentication del proyecto exclusivo.');
  if(settings.mailer_autoconfirm)throw Error('Activa Confirm email en Authentication del proyecto exclusivo.');
  console.log('Auth responde. Esto no acredita registro, correo ni persistencia: ejecuta npm run test:auth:real con cuentas autorizadas.');
 }catch(error){console.error('No se ha confirmado la conexión: '+error.message);process.exitCode=1}
}
