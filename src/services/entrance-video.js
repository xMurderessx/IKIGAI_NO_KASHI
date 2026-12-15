// Fondo decorativo: las preferencias de accesibilidad siempre tienen prioridad.
export function initEntranceVideo(){
 const video=document.querySelector('#entrance-video');if(!video)return;
 const connection=navigator.connection,screen=matchMedia('(max-width:767px)');
 let pending=null,blocked=false,disposed=false,frame=null,unreliable=false;
 let previousTime=0,progressAt=performance.now();
 // Una estimación «2g» no es una preferencia de accesibilidad: no debe congelar
 // un MP4 ya descargado. Solo se detiene por elecciones reales del usuario.
 const restriction=()=>document.documentElement.dataset.motion==='reduced'?'reduced':connection?.saveData?'save-data':document.hidden?'hidden':null;
 function still(reason){video.pause();video.dataset.videoState=reason;if(reason!=='hidden'){video.classList.remove('is-playing');video.parentElement.classList.remove('is-playing')}}
 function reveal(){if(disposed||restriction()||video.paused||video.readyState<2)return;video.classList.add('is-playing');video.parentElement.classList.add('is-playing');video.dataset.videoState='playing'}
 function decoded(){
  if(typeof video.requestVideoFrameCallback==='function'){if(frame!==null)video.cancelVideoFrameCallback(frame);frame=video.requestVideoFrameCallback(()=>{frame=null;reveal()})}
  else reveal();
 }
 async function sync(){
  if(disposed)return;const reason=restriction();if(reason){still(reason);return}
  if(unreliable)return;
  const source=screen.matches?video.dataset.mobile:video.dataset.desktop;
  if(!source)return still('error');
  if(video.getAttribute('src')!==source){video.classList.remove('is-playing');video.parentElement.classList.remove('is-playing');video.dataset.videoState='loading';video.removeAttribute('poster');video.muted=true;video.defaultMuted=true;video.src=source;video.load();blocked=false;progressAt=performance.now()}
  if(pending||blocked)return;
  if(video.error)video.load();
  if(!video.paused&&video.readyState>=2){decoded();return}
  video.dataset.videoState='loading';pending=video.play();
  try{await pending;if(restriction())still(restriction());else decoded()}
  catch(error){blocked=error.name==='NotAllowedError';if(error.name!=='AbortError')still(blocked?'autoplay-blocked':'error')}
  finally{pending=null}
 }
 const resume=()=>{blocked=false;unreliable=false;progressAt=performance.now();sync()};
 video.addEventListener('playing',decoded);
 video.addEventListener('loadeddata',decoded);
 video.addEventListener('timeupdate',reveal);
 video.addEventListener('canplay',()=>{if(!blocked)sync()});
 video.addEventListener('error',()=>{unreliable=true;still('error')});
 window.addEventListener('ikigai:preferences',resume);
 window.addEventListener('pageshow',resume);window.addEventListener('focus',resume);
 document.addEventListener('visibilitychange',()=>document.hidden?sync():resume());
 connection?.addEventListener?.('change',resume);screen.addEventListener?.('change',resume);
 // Un gesto normal puede permitir autoplay; no se añade un botón Play.
 document.addEventListener('pointerdown',()=>{if(blocked)resume()},{passive:true});
 document.addEventListener('keydown',()=>{if(blocked)resume()});
 const observer=new MutationObserver(sync);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
 // Si el decodificador se congela, la capa CSS continúa y sustituye al MP4.
 const monitor=setInterval(()=>{if(restriction()||video.paused){progressAt=performance.now();return}if(Math.abs(video.currentTime-previousTime)>.02){previousTime=video.currentTime;progressAt=performance.now()}else if(video.classList.contains('is-playing')&&performance.now()-progressAt>3500){unreliable=true;still('stalled')}},1000);
 window.addEventListener('pagehide',event=>{video.pause();if(!event.persisted){disposed=true;clearInterval(monitor);observer.disconnect();if(frame!==null)video.cancelVideoFrameCallback?.(frame)}});
 // No espera al evento load, fuentes externas, Supabase ni períodos de inactividad.
 sync();
}
