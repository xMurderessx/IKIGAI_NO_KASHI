export function initTheme(){
 const root=document.documentElement;
 function update(){const dark=root.dataset.theme==='dark';document.querySelectorAll('[data-theme-toggle]').forEach(button=>{button.setAttribute('aria-pressed',String(dark));button.setAttribute('aria-label',dark?'Activar modo claro':'Activar modo oscuro');button.title=dark?'Activar modo claro':'Activar modo oscuro';const label=dark?'Modo claro':'Modo oscuro';if(button.hasAttribute('data-theme-text')&&button.textContent!==label)button.textContent=label;if(button.hasAttribute('data-theme-icon')&&button.dataset.iconTheme!==root.dataset.theme){button.dataset.iconTheme=root.dataset.theme;button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M20 15.5A8.8 8.8 0 018.5 4 8.8 8.8 0 1020 15.5Z"/>')+'</svg>'}})}
 if(!root.dataset.theme)root.dataset.theme='light';
 update();
 document.addEventListener('click',event=>{if(!event.target.closest('[data-theme-toggle]'))return;root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('ikigai-theme',root.dataset.theme)}catch{}update()});
 // También actualiza el botón cuando un panel se renderiza de nuevo.
 new MutationObserver(update).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('storage',event=>{if(event.key==='ikigai-theme'){root.dataset.theme=event.newValue==='dark'?'dark':'light';update()}});
 window.addEventListener('pageshow',()=>{try{root.dataset.theme=localStorage.getItem('ikigai-theme')==='dark'?'dark':'light'}catch{}update()});
}
