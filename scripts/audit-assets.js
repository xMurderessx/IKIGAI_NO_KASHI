import {books} from '../src/data/catalog.js';import {extras} from '../src/data/extras.js';
import {readFile,writeFile,mkdir} from 'node:fs/promises';import {createHash} from 'node:crypto';import sharp from 'sharp';
const rows=[];
for(let i=0;i<books.length;i++){
 const file=i<4?`img/optimized/${i+1}-480.webp`:`img/${extras[i-4].category==='gorros'?'gorros':'postres'}/${extras[i-4].image}.webp`;
 const bytes=await readFile(file),meta=await sharp(bytes).metadata();
 rows.push({index:i,name:books[i][0],price:books[i][3],file,width:meta.width,height:meta.height,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),type:i<4?'Portada original':books[i][0]==='Taiyaki de matcha'?'Ilustración de referencia; fotografía pendiente':'Fotografía'});
}
// El índice de la fotografía externa se obtiene por nombre, nunca se cambia el orden del carrito.
for(const row of rows)if(row.name==='Dango hanami')row.source='Maakun, Wikimedia Commons, CC BY-SA 3.0';else row.source='Recurso original recuperado de Figma';
await mkdir('docs/pruebas',{recursive:true});await writeFile('docs/pruebas/recursos-auditados.json',JSON.stringify({count:rows.length,uniqueImages:new Set(rows.map(r=>r.sha256)).size,products:rows},null,2));console.log(rows.length+' productos, '+new Set(rows.map(r=>r.sha256)).size+' imágenes diferentes');
