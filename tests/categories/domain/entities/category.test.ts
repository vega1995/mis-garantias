import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createCategory, systemCategoryNames } from '../../../../src/categories/domain/entities/category.ts';

test('conserva los datos de la categoría en una copia', () => {
  const input = {
    id: 'category-1',
    name: 'Electrónica',
    icon: 'tv',
    color: '#111111',
    defaultWarrantyMonths: 12,
    isSystem: true,
    createdAt: '2024-01-31',
  };

  const category = createCategory(input);

  assert.deepEqual(category, input);
  assert.notStrictEqual(category, input);
});

test('define las categorías del sistema', () => {
  assert.deepEqual(systemCategoryNames, ['Electrónica', 'Hogar', 'Electrodomésticos', 'Vehículos']);
});
