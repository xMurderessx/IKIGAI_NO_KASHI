import {supabase} from './supabase.js';
import {sanitizeCart} from '../utils/cart.js';
// Bandeja de salida por usuario: una navegación no pierde cambios pendientes de red.
export function createCartSync({getCart,applyCart,onStatus,count=29}){
 let active=null,generation=0,running=false,ready=false;
 const empty=()=>Array(count).fill(0),outbox=id=>'ikigai-cart-outbox:'+id;
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 async function flush(){
  if(!supabase||!active||!ready||running)return;const id=active,token=generation,pending=read(outbox(id));if(!pending)return;running=true;
  try{
   const {error}=await supabase.rpc('ikigai_replace_cart',{p_owner:id,p_items:pending.qty.flatMap((quantity,index)=>quantity?[{index,quantity}]:[])});if(error)throw error;
   if(active!==id||generation!==token)return;
   if(read(outbox(id))?.id===pending.id)localStorage.removeItem(outbox(id));onStatus('');
  }catch{if(active===id)onStatus('El carrito está guardado en este navegador. La sincronización está pendiente; reintenta al recuperar la conexión.')}
  finally{running=false;if(active&&(active!==id||read(outbox(active))?.id!==pending.id))flush()}
 }
 function changed(qty){
  if(!supabase||!active)return;
  try{write(outbox(active),{id:crypto.randomUUID(),qty:[...qty]});flush()}catch{onStatus('No se pudo preparar la sincronización. Tu carrito actual se conserva.')}
 }
 async function switchUser(id){
  if(active===id&&ready)return;const token=++generation;active=id;ready=false;
  const previous=read('ikigai-cart-owner');
  if(!id){if(previous){const guest=sanitizeCart(read('ikigai-guest-cart'),count);applyCart(guest);localStorage.removeItem('ikigai-cart-owner')}onStatus('');return}
  try{
   const local=sanitizeCart(getCart(),count);
   if(previous&&previous!==id)applyCart(empty());
   const {data,error}=await supabase.from('cart_items').select('catalog_index,quantity').eq('user_id',id);if(error)throw error;
   if(token!==generation)return;const pending=read(outbox(id)),remote=empty();for(const row of data)if(Number.isInteger(row.catalog_index)&&row.catalog_index>=0&&row.catalog_index<count)remote[row.catalog_index]=row.quantity;
   const qty=pending?sanitizeCart(pending.qty,count):previous===id?sanitizeCart(remote,count):previous?sanitizeCart(remote,count):sanitizeCart(remote.map((n,i)=>Math.min(99,n+local[i])),count);
   if(!previous)write('ikigai-guest-cart',empty());write('ikigai-cart-owner',id);ready=true;applyCart(qty);changed(qty);
  }catch{if(token===generation){ready=false;onStatus('El carrito local se conserva. La conexión de tu carrito de cuenta está pendiente.')}}
 }
 function init(){if(!supabase)return;supabase.auth.onAuthStateChange((event,session)=>{if(['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT'].includes(event))setTimeout(()=>switchUser(session?.user.id||null),0)});window.addEventListener('online',()=>{if(ready)flush();else supabase.auth.getSession().then(({data})=>switchUser(data.session?.user.id||null))})}
 return {changed,init,retry:()=>ready?flush():supabase?.auth.getSession().then(({data})=>switchUser(data.session?.user.id||null))};
}
