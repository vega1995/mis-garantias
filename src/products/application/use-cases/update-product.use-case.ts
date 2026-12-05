// Caso de uso de aplicación: actualiza los datos editables de un producto.
// Conserva su identidad y la fecha de registro al guardar los cambios.

import type { CategoryRepository } from '../../../categories/domain/repositories/category.repository.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import type { StoreRepository } from '../../../stores/domain/repositories/store.repository.ts';
import { createProduct, type Product } from '../../domain/entities/product.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export type UpdateProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

export class UpdateProductUseCase {
  private readonly repository: Pick<ProductRepository, 'findById' | 'save'>;
  private readonly categories: Pick<CategoryRepository, 'findById'>;
  private readonly stores: Pick<StoreRepository, 'findById'>;

  constructor(
    repository: Pick<ProductRepository, 'findById' | 'save'>,
    categories: Pick<CategoryRepository, 'findById'>,
    stores: Pick<StoreRepository, 'findById'>,
  ) {
    this.repository = repository;
    this.categories = categories;
    this.stores = stores;
  }

  async execute(id: Product['id'], input: UpdateProductInput, at: IsoDate): Promise<Product> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new RangeError('El producto no existe.');
    }

    if (!await this.categories.findById(input.categoryId)) {
      throw new RangeError('La categoría del producto no existe.');
    }

    if (input.storeId !== undefined && !await this.stores.findById(input.storeId)) {
      throw new RangeError('La tienda del producto no existe.');
    }

    const product = createProduct({
      ...input,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: at,
    });

    await this.repository.save(product);
    return product;
  }
}
