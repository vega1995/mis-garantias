// Caso de uso de aplicación: registra una garantía y calcula su vencimiento.
// Usa la fecha de compra y la duración de la categoría como valores iniciales editables.

import type { CategoryRepository } from '../../../categories/domain/repositories/category.repository.ts';
import { suggestWarrantyDuration } from '../../../products/domain/entities/product.ts';
import type { ProductRepository } from '../../../products/domain/repositories/product.repository.ts';
import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { createWarranty, type Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';

export type CreateWarrantyInput = Omit<
  Warranty,
  'id' | 'startDate' | 'endDate' | 'durationMonths' | 'isArchived' | 'createdAt' | 'updatedAt'
> & Partial<Pick<Warranty, 'startDate' | 'durationMonths'>>;

export class CreateWarrantyUseCase {
  private readonly repository: Pick<WarrantyRepository, 'save'>;
  private readonly products: Pick<ProductRepository, 'findById'>;
  private readonly categories: Pick<CategoryRepository, 'findById'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<WarrantyRepository, 'save'>,
    products: Pick<ProductRepository, 'findById'>,
    categories: Pick<CategoryRepository, 'findById'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.products = products;
    this.categories = categories;
    this.idGenerator = idGenerator;
  }

  async execute(input: CreateWarrantyInput, at: IsoDate): Promise<Warranty> {
    const product = await this.products.findById(input.productId);
    if (!product) {
      throw new RangeError('El producto de la garantía no existe.');
    }

    let durationMonths = input.durationMonths;
    if (durationMonths === undefined) {
      const category = await this.categories.findById(product.categoryId);
      durationMonths = category && suggestWarrantyDuration(product, category);
      if (durationMonths === undefined) {
        throw new RangeError('Especifica la duración de la garantía.');
      }
    }

    const warranty = createWarranty({
      ...input,
      id: this.idGenerator.generate(),
      startDate: input.startDate ?? product.purchaseDate,
      durationMonths,
      isArchived: false,
      createdAt: at,
      updatedAt: at,
    });

    await this.repository.save(warranty);
    return warranty;
  }
}
