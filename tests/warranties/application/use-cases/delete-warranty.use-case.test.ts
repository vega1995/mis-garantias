import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { DeleteWarrantyUseCase } from '../../../../src/warranties/application/use-cases/delete-warranty.use-case.ts';

describe('DeleteWarrantyUseCase', () => {
  test('delega el borrado al repositorio con el ID indicado', async () => {
    const deleteById = mock.fn<(id: string) => Promise<void>>(async () => {});
    const useCase = new DeleteWarrantyUseCase({ deleteById });

    await useCase.execute('garantia-1');
    assert.deepEqual(deleteById.mock.calls.map(({ arguments: args }) => args), [['garantia-1']]);
  });

  test('propaga el fallo de persistencia', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new DeleteWarrantyUseCase({ deleteById: async () => { throw failure; } });

    await assert.rejects(useCase.execute('garantia-1'), (error) => error === failure);
  });
});
