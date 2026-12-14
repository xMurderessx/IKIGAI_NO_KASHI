// Se validan también los datos recuperados del navegador, que pueden estar dañados.
export function sanitizeCart(value, size, limits = []) {
  return Array.from({length: size}, (_, i) => {
    const n = Array.isArray(value) ? value[i] : 0;
    return Number.isSafeInteger(n) && n > 0 ? Math.min(n, limits[i] ?? 99) : 0;
  });
}
export const normalize = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const totalCents = (prices, quantities) => prices.reduce((sum, p, i) => sum + Math.round(p * 100) * quantities[i], 0);
