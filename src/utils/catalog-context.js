// El contexto es temporal y distinto del carrito persistente de localStorage.
export function readContext(key) {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; }
}
export function writeContext(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* Navegar sigue siendo posible. */ }
}
