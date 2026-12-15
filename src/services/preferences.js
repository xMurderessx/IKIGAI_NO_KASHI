// La misma función se inserta en <head> para aplicar el tema antes del primer dibujo.
export function applyInitialPreferences(){
 const root=document.documentElement;let theme=null,motion=null;
 try{theme=localStorage.getItem('ikigai-theme');motion=localStorage.getItem('ikigai-motion')}catch{}
 const dark=typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches;
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.dataset.theme=theme==='dark'||theme!=='light'&&dark?'dark':'light';
 root.dataset.motion=motion==='reduced'||reduced?'reduced':'full';
}
const moon='<path d="M20 15.5A8.8 8.8 0 018.5 4 8.8 8.8 0 1020 15.5Z"/>';
const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
export const themeControl=()=>'<button data-theme-toggle data-theme-icon aria-label="Activar modo oscuro" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'+moon+'</svg></button>';
export function initTheme(){
 const root=document.documentElement,systemTheme=matchMedia('(prefers-color-scheme: dark)'),systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let temporaryTheme=null,temporaryMotion=null;
 function update(){
  const dark=root.dataset.theme==='dark',reduced=root.dataset.motion==='reduced';
  document.querySelectorAll('[data-theme-toggle]').forEach(button=>{
   button.setAttribute('aria-pressed',String(dark));button.setAttribute('aria-label',dark?'Activar modo claro':'Activar modo oscuro');button.title=button.getAttribute('aria-label');
   const label=dark?'Modo oscuro activado · Cambiar a claro':'Modo claro activado · Cambiar a oscuro';
   if(button.hasAttribute('data-theme-text')&&button.textContent!==label)button.textContent=label;
   if(button.hasAttribute('data-theme-icon')&&button.dataset.iconTheme!==root.dataset.theme){button.dataset.iconTheme=root.dataset.theme;button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'+(dark?sun:moon)+'</svg>'}
  });
  document.querySelectorAll('[data-motion-toggle]').forEach(button=>{
   button.setAttribute('aria-pressed',String(!reduced));button.setAttribute('aria-label',reduced?'Activar animaciones':'Desactivar animaciones');button.disabled=systemMotion.matches;
   const label=systemMotion.matches?'Movimiento reducido por tu dispositivo':reduced?'Animaciones desactivadas · Activar':'Animaciones activadas · Desactivar';
   if(button.textContent!==label)button.textContent=label;
  });
 }
 function refresh(){
  const before=root.dataset.theme+'/'+root.dataset.motion;applyInitialPreferences();
  if(temporaryTheme)root.dataset.theme=temporaryTheme;
  if(temporaryMotion&&!systemMotion.matches)root.dataset.motion=temporaryMotion;
  update();if(before!==root.dataset.theme+'/'+root.dataset.motion)window.dispatchEvent(new CustomEvent('ikigai:preferences'));
 }
 document.addEventListener('click',event=>{
  const theme=event.target.closest('[data-theme-toggle]'),motion=event.target.closest('[data-motion-toggle]');if(!theme&&!motion)return;
  if(theme){const value=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('ikigai-theme',value);temporaryTheme=null}catch{temporaryTheme=value}}
  if(motion&&!systemMotion.matches){const value=root.dataset.motion==='reduced'?'full':'reduced';try{localStorage.setItem('ikigai-motion',value);temporaryMotion=null}catch{temporaryMotion=value}}
  refresh();
 });
 new MutationObserver(update).observe(document.body,{childList:true,subtree:true});
 systemTheme.addEventListener?.('change',refresh);systemMotion.addEventListener?.('change',refresh);
 window.addEventListener('storage',event=>{if(['ikigai-theme','ikigai-motion',null].includes(event.key))refresh()});
 window.addEventListener('pageshow',refresh);refresh();
}
