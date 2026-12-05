import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { UpdateProductUseCase, type UpdateProductInput } from '../../../../src/products/application/use-cases/update-product.use-case.ts';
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
const product: Product = {
  id: 'producto-1',
  name: 'Monitor',
  categoryId: 'categoria-1',
  purchaseDate: '2024-01-31',
  createdAt: '2024-01-31',
  updatedAt: '2024-01-31',
};
const existing: Product = { ...product, brand: 'Anterior', storeId: 'tienda-1' };
const at = '2024-02-05';
const input: UpdateProductInput = {
  name: 'Monitor actualizado',
  categoryId: category.id,
  purchaseDate: product.purchaseDate,
};

function setup() {
  const save = mock.fn<(product: Product) => Promise<void>>(async () => undefined);
  const useCase = new UpdateProductUseCase(
    { findById: async (id) => id === existing.id ? existing : undefined, save },
    { findById: async (id) => id === category.id ? category : undefined },
    { findById: async () => undefined },
  );
  return { useCase, save };
}

describe('UpdateProductUseCase', () => {
  test('reemplaza los campos editables y conserva el ID y la fecha de creación', async () => {
    const { useCase, save } = setup();

    const result = await useCase.execute(existing.id, input, at);

    assert.deepEqual(result, { ...input, id: existing.id, createdAt: existing.createdAt, updatedAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[result]]);
  });

  test('rechaza actualizar un producto inexistente sin guardarlo', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute('ausente', input, at), {
      name: 'RangeError',
      message: 'El producto no existe.',
    });
    assert.equal(save.mock.callCount(), 0);
  });

  test('rechaza una categoría o tienda inexistente sin guardar el cambio', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute(existing.id, { ...input, categoryId: 'ausente' }, at), {
      name: 'RangeError',
      message: 'La categoría del producto no existe.',
    });
    await assert.rejects(useCase.execute(existing.id, { ...input, storeId: 'ausente' }, at), {
      name: 'RangeError',
      message: 'La tienda del producto no existe.',
    });
    assert.equal(save.mock.callCount(), 0);
  });
});
