import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { DeleteProductUseCase } from '../../../../src/products/application/use-cases/delete-product.use-case.ts';

describe('DeleteProductUseCase', () => {
  test('delega el borrado al repositorio con el ID indicado', async () => {
    const deleteById = mock.fn<(id: string) => Promise<void>>(async () => {});
    const useCase = new DeleteProductUseCase({ deleteById });

    await useCase.execute('producto-1');
    assert.deepEqual(deleteById.mock.calls.map(({ arguments: args }) => args), [['producto-1']]);
  });

  test('propaga el fallo de persistencia', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new DeleteProductUseCase({ deleteById: async () => { throw failure; } });

    await assert.rejects(useCase.execute('producto-1'), (error) => error === failure);
  });
});
