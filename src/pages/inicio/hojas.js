// CSS arranca sin esperar JS. Este módulo solo pausa pestañas ocultas y reanuda.
export function initMangaSheets(){
 const sheets=document.querySelector('.manga-sheets');if(!sheets)return;
 const sync=()=>{
  const hidden=document.hidden;sheets.classList.toggle('is-suspended',hidden);
  if(!hidden&&document.documentElement.dataset.motion!=='reduced')sheets.getAnimations({subtree:true}).forEach(animation=>{if(animation.playState==='paused')animation.play()});
 };
 document.addEventListener('visibilitychange',sync);window.addEventListener('pageshow',sync);window.addEventListener('ikigai:preferences',sync);sync();
}
