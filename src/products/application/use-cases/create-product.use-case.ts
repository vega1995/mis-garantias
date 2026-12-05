// Caso de uso de aplicación: registra un producto y comprueba sus referencias.
// Vincula la compra con una categoría y, cuando se indica, una tienda.

import type { CategoryRepository } from '../../../categories/domain/repositories/category.repository.ts';
import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import type { StoreRepository } from '../../../stores/domain/repositories/store.repository.ts';
import { createProduct, type Product } from '../../domain/entities/product.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export type CreateProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

export class CreateProductUseCase {
  private readonly repository: Pick<ProductRepository, 'save'>;
  private readonly categories: Pick<CategoryRepository, 'findById'>;
  private readonly stores: Pick<StoreRepository, 'findById'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<ProductRepository, 'save'>,
    categories: Pick<CategoryRepository, 'findById'>,
    stores: Pick<StoreRepository, 'findById'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.categories = categories;
    this.stores = stores;
    this.idGenerator = idGenerator;
  }

  async execute(input: CreateProductInput, at: IsoDate): Promise<Product> {
    if (!await this.categories.findById(input.categoryId)) {
      throw new RangeError('La categoría del producto no existe.');
    }

    if (input.storeId !== undefined && !await this.stores.findById(input.storeId)) {
      throw new RangeError('La tienda del producto no existe.');
    }

    const product = createProduct({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: at,
      updatedAt: at,
    });

    await this.repository.save(product);
    return product;
  }
}
