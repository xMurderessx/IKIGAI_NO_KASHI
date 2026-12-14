import { defineConfig } from 'vite';
import { renderCatalog } from './src/components/catalog.js';
import { pages } from './src/data/pages.js';
import { renderHeader } from './src/components/header.js';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const entries=['index','lectura','postres','gorros','sobre-nosotros','404'];
function errorMiddleware(server,production=false){server.middlewares.use(async(req,res,next)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(!req.headers.accept?.includes('text/html')||!path.startsWith('/IKIGAI_NO_KASHI/'))return next();
 const relative=path.slice('/IKIGAI_NO_KASHI/'.length);
 if(!relative||entries.some(n=>relative===n+'.html')||/\.[a-z0-9]+$/i.test(relative)&&!relative.endsWith('.html'))return next();
 let html=readFileSync(resolve(process.cwd(),production?'dist/404.html':'404.html'),'utf8');
 if(!production)html=await server.transformIndexHtml('/404.html',html);
 res.statusCode=404;res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);
})}
const footer=`<footer><a href="sobre-nosotros.html">ABOUT</a><button onclick="info(1)">TERMS</button><button onclick="info(2)">PRIVACY</button><a href="sobre-nosotros.html#contacto">CONTACTO</a></footer>`;
export default defineConfig({
  base: '/IKIGAI_NO_KASHI/',
  appType:'mpa',
  build:{rollupOptions:{input:Object.fromEntries(['index','lectura','postres','gorros','sobre-nosotros','404'].map(name=>[name,resolve(process.cwd(),name+'.html')]))}},
  plugins: [{name:'contenido-inicial',configureServer:s=>errorMiddleware(s),configurePreviewServer:s=>errorMiddleware(s,true),transformIndexHtml:{order:'pre',handler:html=>{
    const category=Number(html.match(/data-catalog="(\d)"/)?.[1]??1);
    const about=pages[0].map((text,i)=>i===0?'':text==='Misión'||text==='Visión'?'<h2>'+text+'</h2>':'<p>'+text+'</p>').join('');
    return html.replace('<!--header-->',renderHeader(category)).replace('<!--footer-->',footer).replace('<!--about-->',about).replace('<!--catalogo-inicial-->',renderCatalog({category}).html);
  }}}],
});
