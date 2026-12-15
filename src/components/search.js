export function renderSearch(category){
 const label=['Buscar postres, sabores o bebidas','Buscar por título, autor o género','Buscar gorros, modelos o diseños'][category];
 return `<form class="search-box" role="search" aria-label="Buscar en el catálogo"><button type="submit" class="search-submit" aria-label="Buscar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button><input id="search" type="search" placeholder="${label}" aria-label="${label}"><button type="button" id="clear-search" aria-label="Limpiar búsqueda" hidden>×</button></form>`;
}
