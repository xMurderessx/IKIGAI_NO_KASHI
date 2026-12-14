import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
const root=process.cwd(),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm'};
export const server=createServer(async(req,res)=>{
 try{
  let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/IKIGAI_NO_KASHI\//,'/');
  if(path.endsWith('/'))path+='index.html';
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+sep)||path.split('/').some(p=>p.startsWith('.')||p==='node_modules'))throw Error();
  if(!(await stat(file)).isFile())throw Error();
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(await readFile(file));
 }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end((await readFile(resolve(root,'404.html'),'utf8')).replace('<base href="./">','<base href="/IKIGAI_NO_KASHI/">'))}
});
if(process.argv[1]?.endsWith('serve-static.js'))server.listen(5180,'127.0.0.1',()=>console.log('HTML sin Vite: http://127.0.0.1:5180/IKIGAI_NO_KASHI/'));
