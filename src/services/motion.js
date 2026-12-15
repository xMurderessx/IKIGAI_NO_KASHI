// El contenido nunca depende de la animación: siempre parte visible.
export function initMotion(){
 const reduced=()=>document.documentElement.dataset.motion==='reduced';
 const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){if(!reduced())entry.target.animate([{opacity:.75,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});observer.unobserve(entry.target)}}),{threshold:.12}):null;
 const watch=()=>document.querySelectorAll('#catalog article:not([data-motion-ready])').forEach(card=>{card.dataset.motionReady='true';observer?.observe(card)});
 const catalog=document.querySelector('#catalog');if(catalog)new MutationObserver(watch).observe(catalog,{childList:true,subtree:true});watch();
 let count=document.querySelector('#count')?.textContent;const badge=document.querySelector('#count');
 if(badge)new MutationObserver(()=>{if(badge.textContent!==count&&!reduced())badge.animate([{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:220});count=badge.textContent}).observe(badge,{childList:true});
 window.addEventListener('ikigai:preferences',()=>{if(reduced())document.getAnimations().forEach(animation=>animation.cancel())});
}
export function initLoadingLogo(){
 const home=document.body.classList.contains('entrance'),logo=document.querySelector(home?'.entrance-brand img':'header img[alt="Ikigai no Kashi"]');
 if(!logo||document.documentElement.dataset.motion==='reduced')return;
 let finished=false,overlay=null;
 const finish=()=>{finished=true;if(overlay){overlay.classList.add('loading-finished');setTimeout(()=>overlay?.remove(),220)}};
 const ready=Promise.all([logo.decode().catch(()=>{}),document.fonts?.ready||Promise.resolve()]);
 // No se espera al video, a Supabase ni a una duración mínima de la introducción.
 const show=()=>{if(finished)return;overlay=document.createElement('div');overlay.className='brand-loader'+(home?'':' brand-loader-brief');overlay.setAttribute('aria-hidden','true');const img=document.createElement('img');img.src=logo.currentSrc||logo.src;img.width=300;img.height=148;img.alt='';overlay.append(img,document.createElement('span'));document.body.append(overlay)};
 if(home)show();else setTimeout(show,180);
 ready.then(finish,finish);setTimeout(finish,1800);
 window.addEventListener('ikigai:preferences',()=>{if(document.documentElement.dataset.motion==='reduced')finish()});
}
