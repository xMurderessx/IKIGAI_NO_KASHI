import { defineConfig } from 'vite';
import { renderCatalog } from './src/components/catalog.js';
export default defineConfig({
  base: '/IKIGAI_NO_KASHI/',
  plugins: [{name:'catalogo-inicial',transformIndexHtml:{order:'pre',handler:html=>html.replace('<!--catalogo-inicial-->',renderCatalog().html)}}],
});
