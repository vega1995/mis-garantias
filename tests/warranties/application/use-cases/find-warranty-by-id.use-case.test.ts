import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindWarrantyByIdUseCase } from '../../../../src/warranties/application/use-cases/find-warranty-by-id.use-case.ts';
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

describe('FindWarrantyByIdUseCase', () => {
  test('devuelve el registro guardado', async () => {
    const findById = mock.fn<(id: Warranty['id']) => Promise<Warranty | undefined>>(async () => record);
    const useCase = new FindWarrantyByIdUseCase({ findById });

    assert.deepEqual(await useCase.execute(record.id), record);
    assert.deepEqual(findById.mock.calls.map(({ arguments: args }) => args), [[record.id]]);
  });

  test('devuelve undefined cuando no hay registro', async () => {
    const useCase = new FindWarrantyByIdUseCase({ findById: async () => undefined });

    assert.equal(await useCase.execute(record.id), undefined);
  });
});
