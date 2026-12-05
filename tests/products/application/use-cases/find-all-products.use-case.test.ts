import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindAllProductsUseCase } from '../../../../src/products/application/use-cases/find-all-products.use-case.ts';
import type { Product } from '../../../../src/products/domain/entities/product.ts';

const record: Product = {
  id: 'producto-1',
  name: 'Monitor',
  categoryId: 'categoria-1',
  purchaseDate: '2025-01-01',
  createdAt: '2025-01-01',
  updatedAt: '2025-01-01',
};

describe('FindAllProductsUseCase', () => {
  test('devuelve los registros del repositorio', async () => {
    const findAll = mock.fn<() => Promise<Product[]>>(async () => [record]);
    const useCase = new FindAllProductsUseCase({ findAll });

    assert.deepEqual(await useCase.execute(), [record]);
    assert.deepEqual(findAll.mock.calls.map(({ arguments: args }) => args), [[]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindAllProductsUseCase({ findAll: async () => [] });

    assert.deepEqual(await useCase.execute(), []);
  });
});
