import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { FindExpiringWarrantiesUseCase } from '../../../../src/warranties/application/use-cases/find-expiring-warranties.use-case.ts';
import type { Warranty } from '../../../../src/warranties/domain/entities/warranty.ts';

const warranty: Warranty = {
  id: 'garantia-1',
  productId: 'producto-1',
  type: 'store',
  provider: 'Comercio',
  durationMonths: 1,
  startDate: '2024-01-31',
  endDate: '2024-02-29',
  isArchived: false,
  createdAt: '2024-01-31',
  updatedAt: '2024-01-31',
};

describe('FindExpiringWarrantiesUseCase', () => {
  test('devuelve solo las garantías visibles y vigentes dentro del umbral inclusive', async () => {
    const far: Warranty = { ...warranty, id: 'lejana', endDate: '2024-03-01' };
    const archived: Warranty = { ...warranty, id: 'archivada', isArchived: true };
    const expired: Warranty = { ...warranty, id: 'vencida', endDate: '2024-02-21' };
    const future: Warranty = { ...warranty, id: 'futura', startDate: '2024-02-23' };
    const useCase = new FindExpiringWarrantiesUseCase({
      findAll: async () => [far, archived, warranty, expired, future],
    });

    assert.deepEqual(await useCase.execute('2024-02-22', { expiringThresholdDays: 7 }), [warranty]);
  });

  test('devuelve una lista vacía si no hay garantías', async () => {
    const useCase = new FindExpiringWarrantiesUseCase({ findAll: async () => [] });

    assert.deepEqual(await useCase.execute('2024-02-22', { expiringThresholdDays: 7 }), []);
  });
});
