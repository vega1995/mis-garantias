import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindAllStoresUseCase } from '../../../../src/stores/application/use-cases/find-all-stores.use-case.ts';
import type { Store } from '../../../../src/stores/domain/entities/store.ts';

const record: Store = {
  id: 'tienda-1',
  name: 'Comercio',
  createdAt: '2025-01-01',
};

describe('FindAllStoresUseCase', () => {
  test('devuelve los registros del repositorio', async () => {
    const findAll = mock.fn<() => Promise<Store[]>>(async () => [record]);
    const useCase = new FindAllStoresUseCase({ findAll });

    assert.deepEqual(await useCase.execute(), [record]);
    assert.deepEqual(findAll.mock.calls.map(({ arguments: args }) => args), [[]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindAllStoresUseCase({ findAll: async () => [] });

    assert.deepEqual(await useCase.execute(), []);
  });
});
