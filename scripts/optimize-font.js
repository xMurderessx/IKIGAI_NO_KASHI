import { readFile, writeFile, stat } from 'node:fs/promises';
import { compress } from 'wawoff2';
import subsetFont from 'subset-font';
// Misma fuente y todos sus glifos; solo cambia la compresión para la web.
await writeFile('font.woff2', await compress(await readFile('font.ttf')));
console.log(`Nanum: ${(await stat('font.ttf')).size} → ${(await stat('font.woff2')).size} bytes`);
const ranges=[[0x20,0x24f],[0x2000,0x206f],[0x3000,0x303f]];
const characters=ranges.flatMap(([start,end])=>Array.from({length:end-start+1},(_,i)=>String.fromCodePoint(start+i))).join('');
await writeFile('font-latin.woff2',await subsetFont(await readFile('font.ttf'),characters,{targetFormat:'woff2'}));
console.log(`Variante latina: ${(await stat('font-latin.woff2')).size} bytes; fuente completa conservada como respaldo.`);
