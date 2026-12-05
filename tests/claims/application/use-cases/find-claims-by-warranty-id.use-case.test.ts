import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindClaimsByWarrantyIdUseCase } from '../../../../src/claims/application/use-cases/find-claims-by-warranty-id.use-case.ts';
import type { Claim } from '../../../../src/claims/domain/entities/claim.ts';

const record: Claim = {
  id: 'reclamo-1',
  warrantyId: 'garantia-1',
  issue: 'No enciende',
  status: 'open',
  openedAt: '2025-01-01',
  updatedAt: '2025-01-01',
};

describe('FindClaimsByWarrantyIdUseCase', () => {
  test('devuelve los registros para el filtro indicado', async () => {
    const findByWarrantyId = mock.fn<(warrantyId: Claim['warrantyId']) => Promise<Claim[]>>(async () => [record]);
    const useCase = new FindClaimsByWarrantyIdUseCase({ findByWarrantyId });

    assert.deepEqual(await useCase.execute(record.warrantyId), [record]);
    assert.deepEqual(findByWarrantyId.mock.calls.map(({ arguments: args }) => args), [[record.warrantyId]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindClaimsByWarrantyIdUseCase({ findByWarrantyId: async () => [] });

    assert.deepEqual(await useCase.execute(record.warrantyId), []);
  });
});
