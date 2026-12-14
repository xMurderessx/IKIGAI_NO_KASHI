import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { renderHeader } from '../src/components/header.js';
import { renderCatalog } from '../src/components/catalog.js';
import { pages } from '../src/data/pages.js';

const entries={index:null,lectura:1,postres:0,gorros:2,'sobre-nosotros':null,'404':null};
const footer='<footer><a href="sobre-nosotros.html">ABOUT</a><button onclick="info(1)">TERMS</button><button onclick="info(2)">PRIVACY</button><a href="sobre-nosotros.html#contacto">CONTACTO</a></footer>';
const about=pages[0].slice(1).map(text=>['Misión','Visión'].includes(text)?'<h2>'+text+'</h2>':'<p>'+text+'</p>').join('');
function region(html,key,content){
 const start=`<!--ikigai:${key}-->`,end=`<!--/ikigai:${key}-->`;
 const marker=new RegExp(`<!--ikigai:${key}-->[\\s\\S]*?<!--/ikigai:${key}-->`);
 return marker.test(html)?html.replace(marker,()=>start+content+end):html.replace(`<!--${key}-->`,()=>start+content+end);
}
// Los HTML guardan contenido real. Vite y el acceso estático usan los mismos componentes.
for(const [name,category]of Object.entries(entries)){
 const file=name+'.html';let html=await readFile(file,'utf8');
 html=region(html,'header',renderHeader(category??1));html=region(html,'footer',footer);html=region(html,'about',about);
 if(category!==null)html=region(html,'catalogo-inicial',renderCatalog({category}).html);
 html=html.replace(/<script type="module" src="src\/pages\/[^\"]+"><\/script>/,'<!--vite-entry-->');
 if(name!=='404'&&!html.includes('name="ikigai-runtime"'))html=html.replace('</head>','<meta name="ikigai-runtime" content="static"></head>');
 if(!html.includes('data-theme-init'))html=html.replace('<head>','<head><script data-theme-init>try{document.documentElement.dataset.theme=localStorage.getItem("ikigai-theme")==="dark"?"dark":"light"}catch{}</script>');
 if(name!=='404'&&!html.includes('public/runtime/loader.js'))html=html.replace('</body>','<script defer src="./public/runtime/loader.js"></script></body>');
 await writeFile(file,html.replace(/[ \t]+$/gm,''));
}
await mkdir('public/runtime',{recursive:true});
await build({entryPoints:{app:'app.js',inicio:'src/pages/inicio.js'},outdir:'public/runtime',bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'none',define:{'import.meta.env':'globalThis.__IKIGAI_ENV__','import.meta.url':'globalThis.__IKIGAI_SOURCE_URL__'},plugins:[{name:'imagenes-estaticas',setup(builder){builder.onLoad({filter:/[\\/]app\.js$/},async({path})=>({contents:(await readFile(path,'utf8')).replace(/const shopFiles=.*\r?\nconst shopImages=.*\r?\n/,'const shopImages={};\n'),loader:'js'}))}}]});
console.log('Seis HTML con contenido real y dos runtimes clásicos preparados.');
