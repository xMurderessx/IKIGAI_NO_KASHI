// SOLO contrato/interfaz con respuestas HTTP controladas. No certifica Supabase real.
import {chromium,expect} from '@playwright/test';import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
export async function verifyAccountInterface(browser,base){
 const uid='11111111-1111-4111-8111-111111111111',email='interfaz@example.invalid';
 const user={id:uid,aud:'authenticated',role:'authenticated',email,email_confirmed_at:new Date().toISOString(),created_at:new Date().toISOString(),user_metadata:{name:'Prueba de interfaz',username:'lector_ui'}};
 const jwt='eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify({sub:uid,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')+'.c2lnbmF0dXJl';
 let profile={id:uid,username:'lector_ui',display_name:'Prueba de interfaz',bio:'',favorite_genres:[],profile_theme:'manga',accent_color:'#780606',avatar_frame:'none',avatar_url:'preset:ink',banner_url:'preset:manga'},favorites=[],cart=[],logins=0,uploads=0,updates=0,registrations=0,rollbackFiles=0,denySave=true;
 const errors=[],photo=await readFile('img/postres/mochi-fresa.webp');await mkdir('test-results/cuentas-ui',{recursive:true});
 async function context(width){
  const c=await browser.newContext({viewport:{width,height:width===390?844:900}});
  await c.addInitScript(()=>{window.__IKIGAI_PUBLIC_CONFIG__={VITE_SUPABASE_URL:'https://ikigai-ui-tests.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_ui_test_only'}});
  await c.route('https://ikigai-ui-tests.supabase.co/**',async route=>{
   const request=route.request(),url=new URL(request.url()),path=url.pathname,method=request.method();let data={};try{data=request.postDataJSON()||{}}catch{}
   const json=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
   if(path.endsWith('/token')){logins++;return json({access_token:jwt,refresh_token:'ui-test-refresh',expires_in:3600,token_type:'bearer',user})}
   if(path.endsWith('/user'))return json(user);
   if(path.endsWith('/logout'))return route.fulfill({status:204});
   if(path.endsWith('/recover'))return json({});
   if(path.endsWith('/ikigai_username_available'))return json(data.p_username!=='ocupado');
   if(path.endsWith('/signup')){registrations++;assert.equal(data.data.username,'nuevo_lector');return json({...user,user_metadata:data.data})}
   if(path.endsWith('/profiles')){assert.equal(url.searchParams.get('id'),'eq.'+uid);if(method==='GET')return json([profile]);if(method==='PATCH'){if(denySave){denySave=false;return json({code:'42501',message:'Denegación controlada para probar reintento'},403)}profile={...profile,...data};updates++;return json({id:uid})}}
   if(path.endsWith('/favorites')){if(method==='GET')return json(favorites.map(catalog_index=>({catalog_index})));if(method==='POST'){assert.equal(data.user_id,uid);favorites=[...new Set([...favorites,data.catalog_index])];return json(null)}if(method==='DELETE'){favorites=favorites.filter(i=>'eq.'+i!==url.searchParams.get('catalog_index'));return json(null)}}
   if(path.endsWith('/cart_items'))return json(cart);
   if(path.endsWith('/orders'))return json([{id:'33333333-3333-4333-8333-333333333333',total:130,created_at:new Date().toISOString(),order_items:[{name:'Berserk',quantity:1,unit_price:40},{name:'Mochi de fresa',quantity:1,unit_price:10},{name:'Gorra Urban Dusty Rose',quantity:1,unit_price:80}]}]);
   if(path.endsWith('/ikigai_replace_cart')){cart=data.p_items.map(x=>({catalog_index:x.index,quantity:x.quantity}));return json(null)}
   if(path.startsWith('/storage/v1/object/sign/')&&method==='POST')return json({signedURL:path.replace('/storage/v1','')+'?token=ui-test'});
   if(path.startsWith('/storage/v1/object/sign/')&&method==='GET')return route.fulfill({status:200,contentType:'image/webp',body:photo});
   if(path.startsWith('/storage/v1/object/')&&method==='POST'){uploads++;return json({Key:path.replace('/storage/v1/object/',''),Id:crypto.randomUUID()})}
   if(path==='/storage/v1/object/ikigai-profile-media'&&method==='DELETE'){rollbackFiles+=data.prefixes.length;return json([])}
   throw new Error('Solicitud de prueba no prevista: '+method+' '+path);
  });return c;
 }
 const c=await context(390),p=await c.newPage();p.on('pageerror',error=>errors.push(error.message));
 try{
  await p.goto(base+'lectura.html');await p.locator('header button[aria-label=Perfil]').click();await expect(p.locator('#panel h2')).toHaveText('Iniciar sesión');
  await p.getByRole('button',{name:'¿No tienes cuenta? Regístrate',exact:true}).click();
  for(const [key,value]of Object.entries({name:'Prueba de interfaz',username:'ocupado',email,password:'PruebaSoloInterfaz123',confirm_password:'PruebaSoloInterfaz123'}))await p.locator(`[name=${key}]`).fill(value);
  await p.locator('[name=terms]').check();await p.locator('#account-form [type=submit]').click();await expect(p.locator('#account-feedback')).toContainText('ocupado');assert.equal(registrations,0);
  await p.locator('[name=username]').fill('nuevo_lector');await p.locator('#account-form [type=submit]').click();await expect(p.locator('#account-feedback')).toContainText('confirmación');assert.equal(registrations,1);
  await p.getByRole('button',{name:'¿Ya tienes cuenta? Inicia sesión',exact:true}).click();
  await p.locator('[name=email]').fill(email);await p.locator('[name=password]').fill('PruebaSoloInterfaz123');
  await p.evaluate(()=>{const form=document.querySelector('#account-form');form.requestSubmit();form.requestSubmit()});
  await expect(p.locator('#panel h2')).toHaveText('Mi perfil');assert.equal(logins,1);
  await expect(p.locator('header button[aria-label=Perfil]')).toHaveAttribute('data-authenticated','true');
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('ikigai-auth-')&&k!=='ikigai-auth-remember')),false);
  assert.equal(await p.evaluate(()=>Object.keys(sessionStorage).some(k=>k.startsWith('ikigai-auth-')&&k!=='ikigai-auth-remember')),true);
  await p.getByRole('button',{name:'Editar perfil',exact:true}).click();
  await p.locator('[name=username]').fill('lector_personal');await p.locator('[name=display_name]').fill('Mi rincón manga');await p.locator('[name=bio]').fill('Biografía de prueba de interfaz.');await p.locator('[name=profile_theme]').selectOption('sakura');await p.locator('[name=avatar_frame]').selectOption('ink');await p.locator('[name=accent_color]').fill('#cc0000');await p.locator('input[name=favorite_genres]').first().check();
  await p.locator('[data-upload=avatar_url]').setInputFiles({name:'no-es-foto.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="window.badUpload=true"/>')});await expect(p.locator('#account-feedback')).toContainText('Solo se permiten');assert.equal(await p.evaluate(()=>Boolean(window.badUpload)),false);
  await p.locator('[data-upload=avatar_url]').setInputFiles({name:'avatar.png',mimeType:'image/png',buffer:photo});await expect(p.locator('#profile-crop')).toBeVisible();await p.locator('[data-crop=zoom]').fill('1.25');await p.getByRole('button',{name:'Aplicar recorte',exact:true}).click();await expect(p.locator('#profile-crop')).not.toBeVisible();
  await p.locator('[data-upload=banner_url]').setInputFiles({name:'banner.png',mimeType:'image/png',buffer:photo});await expect(p.locator('#profile-crop')).toBeVisible();await p.getByRole('button',{name:'Aplicar recorte',exact:true}).click();
  await expect(p.locator('#profile-preview')).toContainText('Mi rincón manga');assert.equal(updates,0);assert.equal(uploads,0);
  await p.locator('dialog').evaluate(el=>el.scrollTop=0);await p.screenshot({path:'test-results/cuentas-ui/vista-previa-movil.png',animations:'disabled'});
  await p.locator('#profile-editor [type=submit]').click();await expect(p.locator('#account-feedback')).toContainText('No tienes permiso');assert.equal(rollbackFiles,2);assert.equal(updates,0);await expect(p.locator('#profile-preview')).toContainText('Mi rincón manga');
  await p.locator('#profile-editor [type=submit]').click();await expect(p.locator('#panel h2')).toHaveText('Mi perfil');await expect(p.locator('#panel')).toContainText('Perfil guardado correctamente');assert.equal(uploads,4);assert.equal(updates,1);assert.equal(profile.bio,'Biografía de prueba de interfaz.');
  await p.reload();await expect(p.locator('#panel')).toContainText('Mi rincón manga');
  await p.locator('dialog').evaluate(el=>el.scrollTop=0);await p.screenshot({path:'test-results/cuentas-ui/perfil-movil.png',animations:'disabled'});
  await p.keyboard.press('Escape');await p.getByRole('button',{name:'Ver Berserk',exact:true}).click();await p.getByRole('button',{name:'Guardar / quitar de favoritos',exact:true}).click();await expect(p.locator('#favorite-feedback')).toHaveText('Producto guardado en favoritos.');
  await p.keyboard.press('Escape');await p.locator('header button[aria-label=Perfil]').click();await p.getByRole('button',{name:'Mis favoritos',exact:true}).click();await expect(p.locator('.favorite-list')).toContainText('Berserk');await p.getByRole('button',{name:'Quitar de favoritos',exact:true}).click();await expect(p.locator('#panel')).toContainText('Aún no has guardado');
  await p.getByRole('button',{name:'Mi perfil',exact:true}).click();await p.getByRole('button',{name:'Historial de pedidos',exact:true}).click();await expect(p.locator('#panel')).toContainText('Berserk');await expect(p.locator('#panel')).toContainText('130 Bs');await p.keyboard.press('Escape');await p.locator('header button[aria-label=Perfil]').click();await p.getByRole('button',{name:'Cerrar sesión',exact:true}).click();await expect(p.locator('#panel h2')).toHaveText('Iniciar sesión');
  await p.locator('[name=email]').fill(email);await p.locator('[name=password]').fill('PruebaSoloInterfaz123');await p.locator('[name=remember]').check();await p.locator('#account-form [type=submit]').click();await expect(p.locator('#panel')).toContainText('Mi rincón manga');
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('ikigai-auth-')&&k!=='ikigai-auth-remember')),true);
  assert.deepEqual(errors,[]);
 }finally{await c.close()}
 // Segundo contexto sin almacenamiento compartido: el perfil procede de la API de prueba.
 const second=await context(1440),q=await second.newPage();try{await q.goto(base+'lectura.html#login');await q.locator('[name=email]').fill(email);await q.locator('[name=password]').fill('PruebaSoloInterfaz123');await q.locator('#account-form [type=submit]').click();await expect(q.locator('#panel')).toContainText('Mi rincón manga');await q.screenshot({path:'test-results/cuentas-ui/perfil-pc.png',fullPage:true,animations:'disabled'});await q.keyboard.press('Escape');await q.locator('header [data-theme-toggle]').click();await q.locator('header button[aria-label=Perfil]').click();await expect(q.locator('.personal-profile')).toBeVisible();await q.screenshot({path:'test-results/cuentas-ui/perfil-pc-oscuro.png',animations:'disabled'});}finally{await second.close()}
 await writeFile('test-results/cuentas-ui/resultados.json',JSON.stringify({backend:'Respuestas HTTP controladas. NO es una conexión Supabase real.',duplicateLogin:'1 solicitud',registration:{registrations,usernameConflict:'Bloqueado antes del alta',emailConfirmation:'Aviso comprobado'},profileUpdates:updates,uploads,rollbackFiles,saveFailure:'Selección conservada, limpieza de archivos no referenciados y reintento OK',crop:'WebP local',previewBeforeSave:'OK',rememberSession:'SessionStorage y localStorage del SDK según elección',favorites:'Añadir/quitar mediante API de prueba',secondContext:'Perfil recuperado de API controlada',errors},null,2));
}
if(process.argv[1]?.endsWith('account-ui-mock.js')){const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chromium')});try{await verifyAccountInterface(browser,process.env.TEST_URL||'http://127.0.0.1:5173/IKIGAI_NO_KASHI/');console.log('Interfaz de cuenta/perfil y recortes OK; backend controlado, NO Supabase real.')}finally{await browser.close()}}
