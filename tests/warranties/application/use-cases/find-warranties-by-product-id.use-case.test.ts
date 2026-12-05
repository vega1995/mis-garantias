import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindWarrantiesByProductIdUseCase } from '../../../../src/warranties/application/use-cases/find-warranties-by-product-id.use-case.ts';
import type { Warranty } from '../../../../src/warranties/domain/entities/warranty.ts';

const record: Warranty = {
  id: 'garantia-1',
  productId: 'producto-1',
  type: 'store',
  provider: 'Comercio',
  durationMonths: 12,
  startDate: '2025-01-01',
  endDate: '2026-01-01',
  isArchived: false,
  createdAt: '2025-01-01',
  updatedAt: '2025-01-01',
};

describe('FindWarrantiesByProductIdUseCase', () => {
  test('devuelve los registros para el filtro indicado', async () => {
    const findByProductId = mock.fn<(productId: Warranty['productId']) => Promise<Warranty[]>>(async () => [record]);
    const useCase = new FindWarrantiesByProductIdUseCase({ findByProductId });

    assert.deepEqual(await useCase.execute(record.productId), [record]);
    assert.deepEqual(findByProductId.mock.calls.map(({ arguments: args }) => args), [[record.productId]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindWarrantiesByProductIdUseCase({ findByProductId: async () => [] });

    assert.deepEqual(await useCase.execute(record.productId), []);
  });
});
