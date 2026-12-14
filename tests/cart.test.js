import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeCart, normalize, totalCents } from '../src/utils/cart.js';
test('rechaza cantidades dañadas y limita stock', () => {
  assert.deepEqual(sanitizeCart([-2, '3', 1.5, 100, null, 2], 6, [9,9,9,5,9,9]), [0,0,0,5,0,2]);
  assert.deepEqual(sanitizeCart({}, 4), [0,0,0,0]);
});
test('precios exactos y búsquedas sin tildes', () => {
  assert.equal(totalCents([40,30,0.1], [2,1,3]), 11030);
  assert.equal(normalize('ACCIÓN · Ficción'), 'accion · ficcion');
});
