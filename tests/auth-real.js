import {createClient} from '@supabase/supabase-js';import {loadEnv} from 'vite';
import {mkdir,writeFile,readFile} from 'node:fs/promises';import assert from 'node:assert/strict';import sharp from 'sharp';
const env={...loadEnv('test',process.cwd(),''),...process.env};
const report={type:'Supabase real',status:'PENDIENTE',checks:[]};await mkdir('test-results/auth-real',{recursive:true});
const save=()=>writeFile('test-results/auth-real/resultados.json',JSON.stringify(report,null,2));
const keys=['VITE_SUPABASE_URL','VITE_SUPABASE_PUBLISHABLE_KEY','VITE_SUPABASE_PROJECT_REF','IKIGAI_TEST_EMAIL','IKIGAI_TEST_PASSWORD','IKIGAI_SECOND_TEST_EMAIL','IKIGAI_SECOND_TEST_PASSWORD'];
if(keys.some(key=>!env[key])){report.reason='Falta configurar el proyecto exclusivo y dos cuentas dedicadas de prueba. No se ejecutaron solicitudes de Auth, Storage ni base de datos.';await save();console.log('OMITIDA autenticación real: proyecto/usuarios de prueba pendientes.');process.exit(0)}
assert.equal(new URL(env.VITE_SUPABASE_URL).hostname,env.VITE_SUPABASE_PROJECT_REF+'.supabase.co','El identificador no coincide con el proyecto exclusivo autorizado');
const publicKey=env.VITE_SUPABASE_PUBLISHABLE_KEY;assert.ok(publicKey.startsWith('sb_publishable_')||publicKey.startsWith('eyJ')&&JSON.parse(Buffer.from(publicKey.split('.')[1],'base64url').toString()).role==='anon','Solo se permiten claves públicas publishable o anon, nunca administrativas.');
for(const key of ['IKIGAI_TEST_EMAIL','IKIGAI_SECOND_TEST_EMAIL'])assert.match(env[key],/(^ikigai-test|\+ikigai-test)/i,'Usa cuentas/alias dedicados ikigai-test; no cuentas personales existentes.');
const client=()=>createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const a=client(),b=client(),paths=[];let owner=null;
async function login(api,email,password){
 let result=await api.auth.signInWithPassword({email,password});
 if(result.error?.code==='invalid_credentials'){
  const created=await api.auth.signUp({email,password,options:{data:{name:'IKIGAI cuenta autorizada de pruebas'},emailRedirectTo:'https://xmurderessx.github.io/IKIGAI_NO_KASHI/lectura.html'}});
  if(created.error)throw created.error;if(!created.data.session)throw Object.assign(new Error('Confirma los correos de las cuentas de prueba antes de repetir.'),{pending:true});result=created;
 }
 if(result.error)throw result.error;return result.data.user;
}
try{
 const ua=await login(a,env.IKIGAI_TEST_EMAIL,env.IKIGAI_TEST_PASSWORD),ub=await login(b,env.IKIGAI_SECOND_TEST_EMAIL,env.IKIGAI_SECOND_TEST_PASSWORD);owner=ua.id;assert.notEqual(ua.id,ub.id);report.checks.push('Inicio de sesión real de dos usuarios distintos');
 const profile={username:'test_'+crypto.randomUUID().replaceAll('-','').slice(0,16),display_name:'Perfil de prueba IKIGAI',bio:'Prueba real autorizada de persistencia',profile_theme:'sakura',accent_color:'#780606',avatar_frame:'ink',favorite_genres:['Fantasía']};
 let result=await a.from('profiles').update(profile).eq('id',ua.id).select('id').single();if(result.error)throw result.error;
 const image=await sharp(await readFile('img/logo.png')).resize(512,512,{fit:'contain',background:'#780606'}).webp().toBuffer();
 for(const kind of ['avatar','banner']){const path=ua.id+'/'+kind+'/'+crypto.randomUUID()+'.webp';result=await a.storage.from('ikigai-profile-media').upload(path,image,{contentType:'image/webp'});if(result.error)throw result.error;paths.push(path)}
 result=await a.from('profiles').update({avatar_url:paths[0],banner_url:paths[1]}).eq('id',ua.id);if(result.error)throw result.error;
 result=await a.storage.from('ikigai-profile-media').createSignedUrl(paths[0],60);if(result.error)throw result.error;assert.equal((await fetch(result.data.signedUrl)).ok,true);report.checks.push('Avatar/banner reales subidos a Storage privado y descargados con URL firmada');
 const leaked=await b.storage.from('ikigai-profile-media').createSignedUrl(paths[0],60);assert.ok(leaked.error,'El usuario B no debe firmar la fotografía de A');
 const other=await b.from('profiles').update({bio:'Intento de otra cuenta'}).eq('id',ua.id).select('id');if(other.error&&other.error.code!=='42501')throw other.error;assert.equal(other.data?.length||0,0);report.checks.push('RLS real: B no modifica el perfil ni lee la imagen privada de A');
 result=await a.from('favorites').upsert({user_id:ua.id,catalog_index:2});if(result.error)throw result.error;
 const hidden=await b.from('favorites').select('*').eq('user_id',ua.id);if(hidden.error)throw hidden.error;assert.equal(hidden.data.length,0);
 const request=crypto.randomUUID(),params={p_expected_total:130,p_owner:ua.id,p_request:request,p_items:[{index:2,quantity:1},{index:11,quantity:1},{index:5,quantity:1}],p_customer:{name:'IKIGAI prueba autorizada',phone:'00000000',address:'Sin envío: pedido de prueba'}};
 const order=await a.rpc('ikigai_record_demo_order',params);if(order.error)throw order.error;const repeat=await a.rpc('ikigai_record_demo_order',params);assert.equal(repeat.data,order.data);const history=await a.from('orders').select('total').eq('id',order.data).single();if(history.error)throw history.error;assert.equal(Number(history.data.total),130);report.checks.push('Pedido real en base de datos, marcado test: total 130 Bs e idempotencia. Sin cobro ni envío');
 await a.auth.signOut({scope:'local'});const anotherDevice=client();await login(anotherDevice,env.IKIGAI_TEST_EMAIL,env.IKIGAI_TEST_PASSWORD);const recovered=await anotherDevice.from('profiles').select('*').eq('id',ua.id).single();if(recovered.error)throw recovered.error;for(const key of ['username','bio','profile_theme','avatar_frame'])assert.equal(recovered.data[key],profile[key]);assert.equal(recovered.data.avatar_url,paths[0]);report.checks.push('Cierre/reinicio y nuevo cliente aislado: personalización recuperada del servidor');
 if(env.IKIGAI_TEST_RECOVERY==='true'){const reset=await anotherDevice.auth.resetPasswordForEmail(env.IKIGAI_TEST_EMAIL,{redirectTo:'https://xmurderessx.github.io/IKIGAI_NO_KASHI/lectura.html'});if(reset.error)throw reset.error;report.checks.push('Solicitud real de recuperación aceptada; entrega y apertura del correo requieren verificación manual')}
 await anotherDevice.auth.signOut({scope:'local'});report.status='APROBADA';
}catch(error){report.status=error.pending?'PENDIENTE DE CONFIRMACIÓN DE CORREO':'FALLÓ';report.error=error.pending?error.message:'Falló una comprobación real; revisa la configuración del proyecto y sus políticas. Código: '+(error.code||error.name);if(!error.pending)process.exitCode=1}
finally{
 // Solo los archivos creados por esta prueba y la decoración de su cuenta dedicada.
 if(owner&&paths.length){try{await login(a,env.IKIGAI_TEST_EMAIL,env.IKIGAI_TEST_PASSWORD);await a.from('profiles').update({avatar_url:'preset:ink',banner_url:'preset:manga'}).eq('id',owner);await a.storage.from('ikigai-profile-media').remove(paths)}catch{report.cleanup='Revisar archivos de prueba propios pendientes de limpiar'}}
 await a.auth.signOut({scope:'local'}).catch(()=>{});await b.auth.signOut({scope:'local'}).catch(()=>{});await save();console.log(report.status,report.checks);
}
