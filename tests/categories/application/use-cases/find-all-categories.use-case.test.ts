import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindAllCategoriesUseCase } from '../../../../src/categories/application/use-cases/find-all-categories.use-case.ts';
import type { Category } from '../../../../src/categories/domain/entities/category.ts';

const record: Category = {
  id: 'categoria-1',
  name: 'Hogar',
  icon: 'home',
  color: '#238567',
  defaultWarrantyMonths: 12,
  isSystem: false,
  createdAt: '2025-01-01',
};

describe('FindAllCategoriesUseCase', () => {
  test('devuelve los registros del repositorio', async () => {
    const findAll = mock.fn<() => Promise<Category[]>>(async () => [record]);
    const useCase = new FindAllCategoriesUseCase({ findAll });

    assert.deepEqual(await useCase.execute(), [record]);
    assert.deepEqual(findAll.mock.calls.map(({ arguments: args }) => args), [[]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindAllCategoriesUseCase({ findAll: async () => [] });

    assert.deepEqual(await useCase.execute(), []);
  });
});
