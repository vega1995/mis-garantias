import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { OpenClaimUseCase } from '../../../../src/claims/application/use-cases/open-claim.use-case.ts';
import type { Claim } from '../../../../src/claims/domain/entities/claim.ts';
import { WarrantyNotActiveError } from '../../../../src/claims/domain/errors/warranty-not-active-error.ts';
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
const input = { warrantyId: warranty.id, issue: 'No enciende', ticketNumber: 'T-1' };

function setup() {
  const save = mock.fn<(claim: Claim) => Promise<void>>(async () => undefined);
  const useCase = new OpenClaimUseCase(
    { save },
    { findById: async (id) => id === warranty.id ? warranty : undefined },
    { generate: () => 'reclamo-1' },
  );
  return { useCase, save };
}

describe('OpenClaimUseCase', () => {
  test('abre y guarda un reclamo al final del día de vencimiento', async () => {
    const { useCase, save } = setup();
    const at = '2024-02-29T23:59:59Z';

    const result = await useCase.execute(input, at);

    assert.deepEqual(result, { ...input, id: 'reclamo-1', status: 'open', openedAt: at, updatedAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[result]]);
  });

  test('rechaza abrir un reclamo fuera de la vigencia sin guardar', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute(input, '2024-03-01'), WarrantyNotActiveError);
    assert.equal(save.mock.callCount(), 0);
  });

  test('rechaza una garantía inexistente sin guardar', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute({ ...input, warrantyId: 'ausente' }, '2024-02-29T23:59:59Z'), {
      name: 'RangeError',
      message: 'La garantía del reclamo no existe.',
    });
    assert.equal(save.mock.callCount(), 0);
  });
});
