import {createClient} from '@supabase/supabase-js';
// La configuración pública se comparte entre Vite y el HTML estático.
const embedded=globalThis.__IKIGAI_PUBLIC_CONFIG__||{};
const url=import.meta.env.VITE_SUPABASE_URL||embedded.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||embedded.VITE_SUPABASE_PUBLISHABLE_KEY;
export const initialAuthURL=typeof location!=='undefined'?location.href:'';
export const authCallback=/[?#&](access_token|refresh_token|error_description|code)=/.test(initialAuthURL);
export const recoveryCallback=/[&#]type=recovery(?:&|$)/.test(initialAuthURL)||initialAuthURL.endsWith('#password');
const preference='ikigai-auth-remember';let remember=false;
try{remember=(sessionStorage.getItem(preference)??localStorage.getItem(preference))==='true'}catch{}
const storageKey='ikigai-auth-'+String(url||'unconfigured').replace(/^https?:\/\//,'').split('.')[0];
const storage=()=>remember?localStorage:sessionStorage;
export function rememberSession(value){
 remember=Boolean(value);
 // Solo el SDK guarda tokens de sesión. Nunca guardamos la contraseña.
 try{sessionStorage.setItem(preference,String(remember));localStorage.setItem(preference,String(remember));
  const other=remember?sessionStorage:localStorage,current=other.getItem(storageKey);
  if(current){storage().setItem(storageKey,current);other.removeItem(storageKey)}
 }catch{throw new Error('Habilita el almacenamiento del navegador para iniciar sesión.')}
}
let client=null;
const timedFetch=async(input,options={})=>{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);if(options.signal?.aborted)controller.abort();else options.signal?.addEventListener('abort',()=>controller.abort(),{once:true});try{return await fetch(input,{...options,signal:controller.signal})}finally{clearTimeout(timeout)}};
try{
 let safeKey=typeof key==='string'&&key.startsWith('sb_publishable_');
 if(typeof key==='string'&&key.startsWith('eyJ')){const payload=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));safeKey=payload.role==='anon'}
 const endpoint=new URL(url);
 if(endpoint.protocol==='https:'&&safeKey)client=createClient(url,key,{global:{fetch:timedFetch},auth:{storageKey,storage:{getItem:k=>{try{return storage().getItem(k)}catch{return null}},setItem:(k,v)=>storage().setItem(k,v),removeItem:k=>{try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}},persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
}catch{}
export const supabase=client;
export const authStatus={configured:Boolean(client),protocol:typeof location==='undefined'?'':location.protocol};
export function requireSupabase(){if(!supabase)throw Object.assign(new Error('Supabase no configurado'),{code:'not_configured'});if(location.protocol==='file:')throw new Error('Abre la página con Vite o Live Server para utilizar una cuenta segura.');return supabase}
const redirect=()=>new URL('lectura.html',new URL(import.meta.env.BASE_URL,location.href)).href;
export const auth={
 register:async(email,password,name,username)=>{const api=requireSupabase();const available=await api.rpc('ikigai_username_available',{p_username:username});if(available.error)throw available.error;if(!available.data)throw Object.assign(new Error('Nombre de usuario ocupado'),{code:'23505'});return api.auth.signUp({email:email.trim(),password,options:{data:{name,display_name:name,username},emailRedirectTo:redirect()}})},
 login:(email,password)=>requireSupabase().auth.signInWithPassword({email:email.trim(),password}),
 logout:()=>requireSupabase().auth.signOut({scope:'local'}),
 recover:email=>requireSupabase().auth.resetPasswordForEmail(email.trim(),{redirectTo:redirect()}),
 password:value=>requireSupabase().auth.updateUser({password:value}),
};
