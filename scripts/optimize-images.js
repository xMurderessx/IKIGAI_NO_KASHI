import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
await mkdir('img/optimized',{recursive:true});
for(const n of [1,2,3,4]){
 const source=`img/${n}.png`, target=`img/optimized/${n}.webp`;
 // WebP sin pérdida: mismas dimensiones y píxeles; se conserva el archivo original.
 await sharp(source).webp({lossless:true,effort:6}).toFile(target);
 console.log(`${source}: ${(await stat(source)).size} → ${(await stat(target)).size} bytes`);
  for(const width of [240,480,800]){
    // Las variantes de pantalla usan calidad alta; el original sin pérdida se conserva arriba.
    await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:95,smartSubsample:true,effort:6}).toFile(`img/optimized/${n}-${width}.webp`);
    await sharp(source).resize({width,withoutEnlargement:true}).avif({quality:65,effort:6}).toFile(`img/optimized/${n}-${width}.avif`);
  }
}
