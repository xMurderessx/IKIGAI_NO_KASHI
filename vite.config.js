import { defineConfig } from 'vite';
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
export default defineConfig({
  base: '/IKIGAI_NO_KASHI/',
  appType:'mpa',
  build:{rollupOptions:{input:Object.fromEntries(['index','lectura','postres','gorros','sobre-nosotros','404'].map(name=>[name,resolve(process.cwd(),name+'.html')]))}},
  plugins: [{name:'contenido-inicial',configureServer:s=>errorMiddleware(s),configurePreviewServer:s=>errorMiddleware(s,true),transformIndexHtml:{order:'pre',handler:html=>{
    const page=html.match(/data-page="([^"]+)"/)?.[1]||'inicio';
    return html.replace('name="ikigai-runtime" content="static"','name="ikigai-runtime" content="vite"').replace('<script defer src="./public/runtime/loader.js"></script>','').replaceAll('./public/inicio/','/inicio/').replaceAll('data-mobile="/inicio/','data-mobile="/IKIGAI_NO_KASHI/inicio/').replaceAll('data-desktop="/inicio/','data-desktop="/IKIGAI_NO_KASHI/inicio/').replace('<base href="./">','<base href="/IKIGAI_NO_KASHI/">').replace('<!--vite-entry-->','<script type="module" src="/src/pages/'+page+'.js"></script>');
  }}}],
});
