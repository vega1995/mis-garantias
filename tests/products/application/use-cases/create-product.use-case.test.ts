import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { CreateProductUseCase, type CreateProductInput } from '../../../../src/products/application/use-cases/create-product.use-case.ts';
import type { Product } from '../../../../src/products/domain/entities/product.ts';

const category = {
  id: 'categoria-1',
  name: 'Hogar',
  icon: 'home',
  color: '#238567',
  defaultWarrantyMonths: 1,
  isSystem: false,
  createdAt: '2024-01-01',
};
const store = { id: 'tienda-1', name: 'Comercio', createdAt: '2024-01-01' };
const input: CreateProductInput = { name: 'Monitor', categoryId: category.id, purchaseDate: '2024-01-31' };
const at = '2024-02-01';

function setup() {
  const save = mock.fn<(product: Product) => Promise<void>>(async () => undefined);
  const findCategoryById = mock.fn(async (id: string) => id === category.id ? category : undefined);
  const findStoreById = mock.fn(async (id: string) => id === store.id ? store : undefined);
  const useCase = new CreateProductUseCase(
    { save },
    { findById: findCategoryById },
    { findById: findStoreById },
    { generate: () => 'producto-1' },
  );
  return { useCase, save, findStoreById };
}

describe('CreateProductUseCase', () => {
  test('guarda el producto con ID generado, fechas y tienda', async () => {
    const { useCase, save } = setup();
    const details = { ...input, storeId: store.id };

    const result = await useCase.execute(details, at);

    assert.deepEqual(result, { ...details, id: 'producto-1', createdAt: at, updatedAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[result]]);
  });

  test('permite registrar un producto sin tienda', async () => {
    const { useCase, findStoreById } = setup();

    assert.equal((await useCase.execute(input, at)).storeId, undefined);
    assert.equal(findStoreById.mock.callCount(), 0);
  });

  test('rechaza referencias inexistentes sin guardar el producto', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute({ ...input, categoryId: 'ausente' }, at), {
      name: 'RangeError',
      message: 'La categoría del producto no existe.',
    });
    await assert.rejects(useCase.execute({ ...input, storeId: 'ausente' }, at), {
      name: 'RangeError',
      message: 'La tienda del producto no existe.',
    });
    assert.equal(save.mock.callCount(), 0);
  });
});
