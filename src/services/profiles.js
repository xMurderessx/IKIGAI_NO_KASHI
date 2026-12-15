import {requireSupabase} from './supabase.js';
import {cleanProfile} from '../utils/account.js';
const bucket='ikigai-profile-media';
async function owner(){const api=requireSupabase(),{data,error}=await api.auth.getUser();if(error)throw error;if(!data.user)throw Object.assign(new Error('Session missing'),{code:'session_not_found'});return {api,user:data.user}}
export async function readProfile(){
 const {api,user}=await owner();let {data,error}=await api.from('profiles').select('id,username,display_name,avatar_url,banner_url,bio,favorite_genres,profile_theme,accent_color,avatar_frame,created_at,updated_at').eq('id',user.id).maybeSingle();
 if(error)throw error;
 if(!data){const metadata=user.user_metadata||{};const result=await api.from('profiles').insert({id:user.id,display_name:metadata.display_name||metadata.name||'',username:metadata.username||null}).select().single();if(result.error)throw result.error;data=result.data}
 const signed={};for(const field of ['avatar_url','banner_url'])if(data[field]&&!data[field].startsWith('preset:')){
  if(!data[field].startsWith(user.id+'/'))continue;
  const result=await api.storage.from(bucket).createSignedUrl(data[field],3600);if(!result.error)signed[field]=result.data.signedUrl;
 }
 return {user,profile:data,signed};
}
export async function saveProfile(input,media={}){
 const values=cleanProfile(input),{api,user}=await owner(),uploaded=[];
 try{
  for(const field of ['avatar_url','banner_url']){
   const file=media[field];
   if(file){if(file.type!=='image/webp'||file.size>2*1024*1024)throw new Error('La imagen preparada supera el límite de 2 MB.');const path=user.id+'/'+(field==='avatar_url'?'avatar':'banner')+'/'+crypto.randomUUID()+'.webp';const result=await api.storage.from(bucket).upload(path,file,{contentType:'image/webp',upsert:false,cacheControl:'3600'});if(result.error)throw result.error;uploaded.push(path);values[field]=path}
   else if(input[field]?.startsWith('preset:'))values[field]=input[field];
  }
  const {error}=await api.from('profiles').update(values).eq('id',user.id).select('id').single();if(error)throw error;
 }catch(error){
  // Una respuesta perdida puede ocurrir después del commit: no borrar archivos ya referenciados.
  if(uploaded.length){try{const saved=await api.from('profiles').select('avatar_url,banner_url').eq('id',user.id).maybeSingle();if(!saved.error){const used=[saved.data?.avatar_url,saved.data?.banner_url],unused=uploaded.filter(path=>!used.includes(path));if(unused.length)await api.storage.from(bucket).remove(unused)}}catch{}}
  throw error;
 }
 return readProfile();
}
export async function favoriteProducts(){const {api,user}=await owner();const {data,error}=await api.from('favorites').select('catalog_index').eq('user_id',user.id).order('created_at',{ascending:false});if(error)throw error;return data.map(i=>i.catalog_index)}
export async function setFavorite(index,value){
 if(!Number.isInteger(index)||index<0||index>28)throw new Error('Producto inválido');
 const {api,user}=await owner();const table=api.from('favorites');const {error}=value?await table.upsert({user_id:user.id,catalog_index:index},{onConflict:'user_id,catalog_index'}):await table.delete().eq('user_id',user.id).eq('catalog_index',index);if(error)throw error;
}
