import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { CreateWarrantyUseCase, type CreateWarrantyInput } from '../../../../src/warranties/application/use-cases/create-warranty.use-case.ts';
import type { Product } from '../../../../src/products/domain/entities/product.ts';
import type { Warranty } from '../../../../src/warranties/domain/entities/warranty.ts';

const category = {
  id: 'categoria-1',
  name: 'Hogar',
  icon: 'home',
  color: '#238567',
  defaultWarrantyMonths: 1,
  isSystem: false,
  createdAt: '2024-01-01',
};
const product: Product = {
  id: 'producto-1',
  name: 'Monitor',
  categoryId: 'categoria-1',
  purchaseDate: '2024-01-31',
  createdAt: '2024-01-31',
  updatedAt: '2024-01-31',
};
const input: CreateWarrantyInput = { productId: product.id, type: 'store', provider: 'Comercio' };
const at = '2024-02-01';

function setup(hasCategory = true) {
  const save = mock.fn<(warranty: Warranty) => Promise<void>>(async () => undefined);
  const findCategoryById = mock.fn(async (id: string) => hasCategory && id === category.id ? category : undefined);
  const useCase = new CreateWarrantyUseCase(
    { save },
    { findById: async (id) => id === product.id ? product : undefined },
    { findById: findCategoryById },
    { generate: () => 'garantia-1' },
  );
  return { useCase, save, findCategoryById };
}

describe('CreateWarrantyUseCase', () => {
  test('usa la compra y la duración de la categoría para calcular el vencimiento', async () => {
    const { useCase, save, findCategoryById } = setup();

    const result = await useCase.execute(input, at);

    assert.deepEqual(result, {
      ...input,
      id: 'garantia-1',
      startDate: '2024-01-31',
      durationMonths: 1,
      endDate: '2024-02-29',
      isArchived: false,
      createdAt: at,
      updatedAt: at,
    });
    assert.deepEqual(findCategoryById.mock.calls.map(({ arguments: args }) => args), [[category.id]]);
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[result]]);
  });

  test('respeta las fechas y la duración explícitas, incluso si la duración es cero', async () => {
    const { useCase, findCategoryById } = setup(false);

    const result = await useCase.execute({ ...input, startDate: '2024-03-15', durationMonths: 0 }, at);

    assert.equal(result.endDate, '2024-03-15');
    assert.equal(findCategoryById.mock.callCount(), 0);
  });

  test('rechaza un producto inexistente o una duración inválida sin guardar', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute({ ...input, productId: 'ausente' }, at), {
      name: 'RangeError',
      message: 'El producto de la garantía no existe.',
    });
    await assert.rejects(useCase.execute({ ...input, durationMonths: -1 }, at), RangeError);
    assert.equal(save.mock.callCount(), 0);
  });

  test('pide indicar la duración cuando la categoría no ofrece un valor', async () => {
    const { useCase, save } = setup(false);

    await assert.rejects(useCase.execute(input, at), {
      name: 'RangeError',
      message: 'Especifica la duración de la garantía.',
    });
    assert.equal(save.mock.callCount(), 0);
  });
});
