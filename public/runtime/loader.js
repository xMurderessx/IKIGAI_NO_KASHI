// Se utiliza únicamente cuando el HTML se sirve sin transformarlo mediante Vite.
if(document.querySelector('meta[name="ikigai-runtime"]')?.content==='static'){
 window.__IKIGAI_SOURCE_URL__=document.baseURI;
 try{window.__IKIGAI_PUBLIC_CONFIG__=JSON.parse(document.querySelector('#ikigai-public-config')?.textContent||'{}')}catch{window.__IKIGAI_PUBLIC_CONFIG__={}}
 window.__IKIGAI_ENV__={BASE_URL:new URL('./',document.baseURI).pathname,...window.__IKIGAI_PUBLIC_CONFIG__};
 const script=document.createElement('script');
 script.src=new URL(document.body.classList.contains('entrance')?'./inicio.js':document.body.classList.contains('error-page')?'./preferencias.js':'./app.js',document.currentScript.src).href;
 script.onerror=()=>{const notice=document.createElement('p');notice.className='notice';notice.setAttribute('role','alert');notice.textContent='No se pudieron cargar los controles. El catálogo sigue disponible. Recarga la página para reintentar.';document.querySelector('main').append(notice)};
 document.body.append(script);
}
