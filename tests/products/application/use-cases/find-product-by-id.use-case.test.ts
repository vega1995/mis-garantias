import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindProductByIdUseCase } from '../../../../src/products/application/use-cases/find-product-by-id.use-case.ts';
import type { Product } from '../../../../src/products/domain/entities/product.ts';

const record: Product = {
  id: 'producto-1',
  name: 'Monitor',
  categoryId: 'categoria-1',
  purchaseDate: '2025-01-01',
  createdAt: '2025-01-01',
  updatedAt: '2025-01-01',
};

describe('FindProductByIdUseCase', () => {
  test('devuelve el registro guardado', async () => {
    const findById = mock.fn<(id: Product['id']) => Promise<Product | undefined>>(async () => record);
    const useCase = new FindProductByIdUseCase({ findById });

    assert.deepEqual(await useCase.execute(record.id), record);
    assert.deepEqual(findById.mock.calls.map(({ arguments: args }) => args), [[record.id]]);
  });

  test('devuelve undefined cuando no hay registro', async () => {
    const useCase = new FindProductByIdUseCase({ findById: async () => undefined });

    assert.equal(await useCase.execute(record.id), undefined);
  });
});
