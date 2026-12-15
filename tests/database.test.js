import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';import {PGlite} from '@electric-sql/pglite';
test('PostgreSQL local: migraciones, privacidad entre usuarios y pedidos idempotentes (no es Supabase remoto)',async()=>{
 const db=new PGlite();
 const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
 try{
  // Sustitutos mínimos del contexto de Auth/Storage para ejecutar RLS nativa de PostgreSQL.
  // No emula confirmación por correo, SDK de Storage ni autenticación Supabase.
  await db.exec(`create role anon;create role authenticated;create schema auth;create schema storage;
   create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}');
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
   create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
   create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
   alter table storage.objects enable row level security;
   create function storage.foldername(text) returns text[] language sql immutable as $$select (string_to_array($1,'/'))[1:array_length(string_to_array($1,'/'),1)-1]$$;
   grant usage on schema auth,storage,public to anon,authenticated;grant all on storage.objects to anon,authenticated;`);
  await db.exec(await readFile('supabase/schema.sql','utf8'));
  const legacy='99999999-9999-4999-8999-999999999999';await db.query('insert into auth.users(id) values($1)',[legacy]);await db.query('insert into public.profiles(id,name,phone,address) values($1,$2,$3,$4)',[legacy,'Perfil legado','00000000','Dato previo de prueba']);
  for(const file of ['supabase/migrations/20261214_profiles.sql','supabase/migrations/20261214_commerce.sql','supabase/seed.sql'])await db.exec(await readFile(file,'utf8'));
  const preserved=(await db.query('select name,display_name,phone,address from public.profiles where id=$1',[legacy])).rows[0];assert.deepEqual(preserved,{name:'Perfil legado',display_name:'Perfil legado',phone:'00000000',address:'Dato previo de prueba'});
  // La migración aditiva debe poder repetirse sin borrar los datos.
  await db.exec(await readFile('supabase/migrations/20261214_profiles.sql','utf8'));
  await db.exec(await readFile('supabase/migrations/20261214_commerce.sql','utf8'));
  assert.equal((await db.query('select count(*)::int as n from public.products')).rows[0].n,29);
  await db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2),($3,$4)',[a,JSON.stringify({name:'Prueba A',username:'lector_a'}),b,JSON.stringify({name:'Prueba B',username:'lector_b'})]);
  async function asUser(id){await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id])}
  await asUser(a);
  await assert.rejects(db.query('select public.place_test_order($1,$2::jsonb,$3::jsonb)',['88888888-8888-4888-8888-888888888888','[]','{}']),error=>error.code==='42501');
  assert.equal((await db.query('select id from public.profiles')).rows[0].id,a);
  await db.query('update public.profiles set bio=$1,profile_theme=$2,avatar_frame=$3 where id=$4',['Biografía guardada','sakura','ink',a]);
  assert.equal((await db.query('update public.profiles set bio=$1 where id=$2',['intrusión',b])).affectedRows,0);
  await assert.rejects(db.query('insert into public.favorites(user_id,catalog_index) values($1,2)',[b]),error=>error.code==='42501');
  await db.query('insert into public.favorites(user_id,catalog_index) values($1,2) on conflict(user_id,catalog_index) do update set catalog_index=excluded.catalog_index',[a]);
  await db.query('insert into public.favorites(user_id,catalog_index) values($1,2) on conflict(user_id,catalog_index) do update set catalog_index=excluded.catalog_index',[a]);
  assert.equal((await db.query('select count(*)::int as n from public.favorites')).rows[0].n,1);
  await db.query('insert into storage.objects(bucket_id,name) values($1,$2)',['ikigai-profile-media',a+'/avatar/foto.webp']);
  await assert.rejects(db.query('insert into storage.objects(bucket_id,name) values($1,$2)',['ikigai-profile-media',b+'/avatar/foto.webp']),error=>error.code==='42501');
  await db.query('select public.ikigai_replace_cart($1::jsonb,$2)' ,[JSON.stringify([{index:2,quantity:1},{index:11,quantity:1},{index:5,quantity:1}]),a]);
  const request='33333333-3333-4333-8333-333333333333',items=JSON.stringify([{index:2,quantity:1,price:1},{index:11,quantity:1},{index:5,quantity:1}]),customer=JSON.stringify({name:'Prueba SQL',phone:'00000000',address:'Sin envío'});
  const result=await db.query('select public.ikigai_record_demo_order($1,$2::jsonb,$3::jsonb,$4,$5) as id',[request,items,customer,a,130]);
  assert.equal((await db.query('select public.ikigai_record_demo_order($1,$2::jsonb,$3::jsonb,$4,$5) as id',[request,items,customer,a,130])).rows[0].id,result.rows[0].id);
  assert.equal(Number((await db.query('select total from public.orders')).rows[0].total),130);
  await assert.rejects(db.query('select public.ikigai_record_demo_order($1,$2::jsonb,$3::jsonb,$4,$5)',['44444444-4444-4444-8444-444444444444',items,customer,a,1]));
  assert.equal((await db.query('select count(*)::int as n from public.orders')).rows[0].n,1);
  await asUser(b);
  for(const table of ['favorites','cart_items','orders','order_items'])assert.equal((await db.query('select count(*)::int as n from public.'+table)).rows[0].n,0);
  assert.equal((await db.query("select count(*)::int as n from storage.objects where bucket_id='ikigai-profile-media'")).rows[0].n,0);
  assert.equal((await db.query('update public.profiles set bio=$1 where id=$2',['intrusión',a])).affectedRows,0);
  await asUser(a);assert.equal((await db.query('select bio from public.profiles')).rows[0].bio,'Biografía guardada');
  await db.exec('reset role;set role anon');
  await assert.rejects(db.query('select * from public.profiles'),error=>error.code==='42501');
  assert.equal((await db.query("select count(*)::int as n from storage.objects where bucket_id='ikigai-profile-media'")).rows[0].n,0);
  await mkdir('test-results/db-local',{recursive:true});await writeFile('test-results/db-local/resultados.json',JSON.stringify({engine:'PostgreSQL local en memoria (PGlite). NO Supabase remoto.',status:'APROBADO',migrations:'Aplicadas y repetidas sin pérdida del perfil legado',catalog:29,rls:'Usuarios A/B aislados en perfiles, favoritos, carrito, pedidos, detalles y objetos privados; anónimo sin acceso',orderTotal:130,idempotency:'Mismo identificador; un solo pedido',priceTampering:'Rechazado; transacción revertida'},null,2));
 }finally{await db.close()}
});
