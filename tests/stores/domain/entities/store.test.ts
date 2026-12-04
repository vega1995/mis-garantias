import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createStore } from '../../../../src/stores/domain/entities/store.ts';

const input = { id: 'store-1', name: 'Tienda local', createdAt: '2024-01-31' };

test('crea una copia de la tienda con sus datos obligatorios', () => {
  const store = createStore(input);

  assert.deepEqual(store, input);
  assert.notStrictEqual(store, input);
});

test('conserva los datos de contacto opcionales de la tienda', () => {
  const details = {
    ...input,
    website: 'https://example.com',
    phone: '+504 2200 0000',
    email: 'contacto@example.com',
    address: 'Tegucigalpa',
  };

  assert.deepEqual(createStore(details), details);
});
