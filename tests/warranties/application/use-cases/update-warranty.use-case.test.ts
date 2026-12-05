import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { UpdateWarrantyUseCase, type UpdateWarrantyInput } from '../../../../src/warranties/application/use-cases/update-warranty.use-case.ts';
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
const input: UpdateWarrantyInput = {
  type: warranty.type,
  provider: warranty.provider,
  durationMonths: warranty.durationMonths,
  startDate: warranty.startDate,
  isArchived: false,
};
const at = '2024-02-05';

function setup(existing = warranty) {
  const save = mock.fn<(warranty: Warranty) => Promise<void>>(async () => undefined);
  const useCase = new UpdateWarrantyUseCase({
    findById: async (id) => id === existing.id ? existing : undefined,
    save,
  });
  return { useCase, save };
}

describe('UpdateWarrantyUseCase', () => {
  test('recalcula el vencimiento al cambiar la duración y conserva el vínculo al producto', async () => {
    const { useCase, save } = setup();

    const result = await useCase.execute(warranty.id, { ...input, durationMonths: 2 }, at);

    assert.deepEqual(result, { ...warranty, durationMonths: 2, endDate: '2024-03-31', updatedAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[result]]);
  });

  test('conserva el vencimiento guardado cuando solo se archiva una garantía existente', async () => {
    const existing = { ...warranty, endDate: '2024-03-02' };
    const { useCase } = setup(existing);

    const result = await useCase.execute(warranty.id, { ...input, isArchived: true }, at);

    assert.deepEqual(result, { ...existing, isArchived: true, updatedAt: at });
  });

  test('rechaza una garantía inexistente o fechas inválidas sin guardar', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute('ausente', input, at), {
      name: 'RangeError',
      message: 'La garantía no existe.',
    });
    await assert.rejects(useCase.execute(warranty.id, { ...input, startDate: '2024-02-30' }, at), RangeError);
    assert.equal(save.mock.callCount(), 0);
  });
});
