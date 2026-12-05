import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { CreateCategoryUseCase, type CreateCategoryInput } from '../../../../src/categories/application/use-cases/create-category.use-case.ts';
import type { Category } from '../../../../src/categories/domain/entities/category.ts';

const input: CreateCategoryInput = {
  name: 'Hogar',
  icon: 'home',
  color: '#238567',
  defaultWarrantyMonths: 12,
};
const id = 'registro-1';
const at = '2025-01-01';

describe('CreateCategoryUseCase', () => {
  test('genera el ID, asigna la fecha y guarda la entidad devuelta', async () => {
    const save = mock.fn<(record: Category) => Promise<void>>(async () => undefined);
    const useCase = new CreateCategoryUseCase({ save }, { generate: () => id });

    const record = await useCase.execute(input, at);

    assert.deepEqual(record, { ...input, id, createdAt: at, isSystem: false });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[record]]);
  });

  test('propaga el fallo de guardado', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new CreateCategoryUseCase({ save: async () => { throw failure; } }, { generate: () => id });

    await assert.rejects(useCase.execute(input, at), (error) => error === failure);
  });
});
