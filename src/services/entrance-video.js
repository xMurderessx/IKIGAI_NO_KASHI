// Fondo decorativo: sin controles visibles; el movimiento se elige en Preferencias.
export function initEntranceVideo(){
 const video=document.querySelector('#entrance-video');if(!video)return;
 const connection=navigator.connection;
 const limited=()=>document.documentElement.dataset.motion==='reduced'||connection?.saveData||['slow-2g','2g'].includes(connection?.effectiveType);
 function still(){video.pause();video.classList.remove('is-playing')}
 async function sync(){
  if(limited()){still();return}
  if(document.hidden){video.pause();return}
  if(!video.src){video.poster=document.querySelector('.entrance-media img')?.currentSrc||'';video.src=matchMedia('(max-width:767px)').matches?video.dataset.mobile:video.dataset.desktop;video.muted=true;video.load()}
  else if(video.error)video.load();
  try{await video.play()}catch{still()}
 }
 video.addEventListener('playing',()=>video.classList.add('is-playing'));
 video.addEventListener('error',still);
 window.addEventListener('ikigai:preferences',sync);
 window.addEventListener('pageshow',sync);
 document.addEventListener('visibilitychange',sync);
 connection?.addEventListener?.('change',sync);
 function start(){if('requestIdleCallback'in window)requestIdleCallback(sync,{timeout:1500});else setTimeout(sync,200)}
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
}
