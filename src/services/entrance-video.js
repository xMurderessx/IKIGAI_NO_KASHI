export function initEntranceVideo(){
 const video=document.querySelector('#entrance-video'),button=document.querySelector('#video-toggle');if(!video||!button)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),connection=navigator.connection;
 const limited=()=>reduced.matches||connection?.saveData||['slow-2g','2g'].includes(connection?.effectiveType);
 let stopped=false;try{stopped=localStorage.getItem('ikigai-video-paused')==='true'}catch{}
 function update(){const playing=!video.paused;button.setAttribute('aria-label',playing?'Pausar fondo animado':'Reproducir fondo animado');button.setAttribute('aria-pressed',String(playing));button.dataset.playing=String(playing)}
 async function play(explicit=false){
  if(!explicit&&(limited()||stopped||document.hidden))return;
  if(!video.src){video.src=matchMedia('(max-width:767px)').matches?video.dataset.mobile:video.dataset.desktop;video.muted=true;video.load()}
  try{await video.play()}catch{update()}
 }
 button.addEventListener('click',()=>{stopped=!video.paused;try{localStorage.setItem('ikigai-video-paused',String(stopped))}catch{}if(stopped)video.pause();else play(true)});
 video.addEventListener('playing',()=>{video.classList.add('is-playing');update()});video.addEventListener('pause',update);video.addEventListener('error',()=>{video.classList.remove('is-playing');update()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else play()});
 reduced.addEventListener('change',()=>{if(limited())video.pause();else play()});connection?.addEventListener('change',()=>{if(limited())video.pause();else play()});
 function start(){if('requestIdleCallback'in window)requestIdleCallback(()=>play(),{timeout:1500});else setTimeout(()=>play(),300)}
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});update();
}
