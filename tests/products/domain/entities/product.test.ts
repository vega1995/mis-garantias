import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createProduct, suggestWarrantyDuration } from '../../../../src/products/domain/entities/product.ts';

const category = { id: 'category-1', defaultWarrantyMonths: 12 };
const input = {
  id: 'product-1',
  name: 'Televisor',
  categoryId: category.id,
  purchaseDate: '2024-01-31',
  createdAt: '2024-01-31',
  updatedAt: '2024-01-31',
};

test('crea una copia del producto con sus datos obligatorios', () => {
  const product = createProduct(input);

  assert.deepEqual(product, input);
  assert.notStrictEqual(product, input);
});

test('conserva los campos opcionales y el precio en centavos', () => {
  const details = {
    ...input,
    brand: 'Marca',
    model: 'TV-42',
    serialNumber: 'TV123',
    storeId: 'store-1',
    purchasePrice: { amountCents: 1999, currency: 'USD' },
    imageUri: 'file:///televisor.jpg',
    notes: 'Compra en oferta',
  };

  assert.deepEqual(createProduct(details), details);
});

test('sugiere la duración de la categoría asociada', () => {
  const product = createProduct(input);

  assert.equal(suggestWarrantyDuration(product, category), 12);
  assert.equal(suggestWarrantyDuration(product, { ...category, id: 'category-2' }), undefined);
});
