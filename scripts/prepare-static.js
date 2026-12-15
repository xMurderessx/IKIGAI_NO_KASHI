import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { renderHeader } from '../src/components/header.js';
import { renderCatalog } from '../src/components/catalog.js';
import { pages } from '../src/data/pages.js';
import {renderFooter} from '../src/components/footer.js';
import {applyInitialPreferences} from '../src/services/preferences.js';

const entries={index:null,lectura:1,postres:0,gorros:2,'sobre-nosotros':null,'404':null};
const about=pages[0].slice(1).map(text=>['Misión','Visión'].includes(text)?'<h2>'+text+'</h2>':'<p>'+text+'</p>').join('');
function region(html,key,content){
 const start=`<!--ikigai:${key}-->`,end=`<!--/ikigai:${key}-->`;
 const marker=new RegExp(`<!--ikigai:${key}-->[\\s\\S]*?<!--/ikigai:${key}-->`);
 return marker.test(html)?html.replace(marker,()=>start+content+end):html.replace(`<!--${key}-->`,()=>start+content+end);
}
// Los HTML guardan contenido real. Vite y el acceso estático usan los mismos componentes.
for(const [name,category]of Object.entries(entries)){
 const file=name+'.html';let html=await readFile(file,'utf8');
 html=region(html,'header',renderHeader(category??1,{showMenu:category!==null}));html=region(html,'footer',renderFooter(name));html=region(html,'about',about);
 if(category!==null)html=region(html,'catalogo-inicial',renderCatalog({category}).html);
 html=html.replace(/<script type="module" src="src\/pages\/[^\"]+"><\/script>/,'<!--vite-entry-->');
 if(!html.includes('name="ikigai-runtime"'))html=html.replace('</head>','<meta name="ikigai-runtime" content="static"></head>');
 const initial='<script data-theme-init>('+applyInitialPreferences.toString()+')();</script>';
 html=html.includes('data-theme-init')?html.replace(/<script data-theme-init>[\s\S]*?<\/script>/,()=>initial):html.replace('<head>','<head>'+initial);
 if(!html.includes('public/runtime/loader.js'))html=html.replace('</body>','<script defer src="./public/runtime/loader.js"></script></body>');
 await writeFile(file,html.replace(/[ \t]+$/gm,''));
}
await mkdir('public/runtime',{recursive:true});
await build({entryPoints:{app:'app.js',inicio:'src/pages/inicio.js',preferencias:'src/pages/error404.js'},outdir:'public/runtime',bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'none',define:{'import.meta.env':'globalThis.__IKIGAI_ENV__','import.meta.url':'globalThis.__IKIGAI_SOURCE_URL__'},plugins:[{name:'imagenes-estaticas',setup(builder){builder.onLoad({filter:/[\\/]app\.js$/},async({path})=>({contents:(await readFile(path,'utf8')).replace(/const shopFiles=.*\r?\nconst shopImages=.*\r?\n/,'const shopImages={};\n'),loader:'js'}))}}]});
console.log('Seis HTML con contenido real y tres runtimes clásicos preparados.');
