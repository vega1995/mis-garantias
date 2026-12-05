import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { CreateStoreUseCase, type CreateStoreInput } from '../../../../src/stores/application/use-cases/create-store.use-case.ts';
import type { Store } from '../../../../src/stores/domain/entities/store.ts';

const input: CreateStoreInput = {
  name: 'Comercio',
  phone: '+504 2222 2222',
};
const id = 'registro-1';
const at = '2025-01-01';

describe('CreateStoreUseCase', () => {
  test('genera el ID, asigna la fecha y guarda la entidad devuelta', async () => {
    const save = mock.fn<(record: Store) => Promise<void>>(async () => undefined);
    const useCase = new CreateStoreUseCase({ save }, { generate: () => id });

    const record = await useCase.execute(input, at);

    assert.deepEqual(record, { ...input, id, createdAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[record]]);
  });

  test('propaga el fallo de guardado', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new CreateStoreUseCase({ save: async () => { throw failure; } }, { generate: () => id });

    await assert.rejects(useCase.execute(input, at), (error) => error === failure);
  });
});
