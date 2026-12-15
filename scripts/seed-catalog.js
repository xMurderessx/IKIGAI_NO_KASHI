import {books} from '../src/data/catalog.js';
import {extras} from '../src/data/extras.js';
import {writeFile} from 'node:fs/promises';
const sql=value=>"'"+String(value).replaceAll("'","''")+"'";
const genres=[...new Set(books.slice(0,4).flatMap(b=>b[2].split(' · ')))];
const genreSQL=genres.map(g=>`insert into public.genres(name) values(${sql(g)}) on conflict(name) do nothing;`).join('\n');
const links=books.slice(0,4).flatMap((b,i)=>b[2].split(' · ').map(g=>`insert into public.product_genres(product_id,genre_id) select p.id,g.id from public.products p,public.genres g where p.catalog_index=${i} and g.name=${sql(g)} on conflict do nothing;`)).join('\n');
const rows=books.map((b,i)=>{const category=i<4?'Mangas':i<11?'Gorros':'Postres',image=b[0]==='Taiyaki de matcha'?null:i<4?`img/optimized/${i+1}-480.webp`:`img/${extras[i-4].category==='gorros'?'gorros':'postres'}/${extras[i-4].image}.webp`;return `insert into public.products(catalog_index,name,author,description,image_url,category_id,price) select ${i},${sql(b[0])},${sql(b[1])},${sql(b[4])},${image===null?'null':sql(image)},c.id,${b[3]} from public.categories c where c.name=${sql(category)} and not exists(select 1 from public.products where catalog_index=${i} or name=${sql(b[0])});`});
await writeFile('supabase/seed.sql','-- Catálogo confirmado. Inserta ausentes; no cambia productos ni precios existentes.\nbegin;\n'+['Mangas','Postres','Gorros'].map(name=>`insert into public.categories(name) values(${sql(name)}) on conflict(name) do nothing;`).join('\n')+'\n'+rows.join('\n')+'\n'+genreSQL+'\n'+links+'\n-- No se inventa stock: el inventario real debe confirmarse antes de vender.\ncommit;\n');
