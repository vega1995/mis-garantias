import type { Category } from '../../../categories/domain/entities/category';
import type { IdGenerator } from '../../../shared/domain/id-generator';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date';
import type { Money } from '../../../shared/domain/value-objects/money';

/** Raíz del agregado de garantías, reclamos, recordatorios y adjuntos. */
export interface Product {
  readonly id: string;
  readonly name: string;
  readonly brand?: string;
  readonly model?: string;
  readonly serialNumber?: string;
  readonly categoryId: string;
  readonly storeId?: string;
  readonly purchaseDate: IsoDate;
  readonly purchasePrice?: Money;
  readonly imageUri?: string;
  readonly notes?: string;
  readonly createdAt: IsoDate;
  readonly updatedAt: IsoDate;
}

export function createProduct(input: Omit<Product, 'id'>, ids: IdGenerator): Product {
  return { ...input, id: ids.generate() };
}

export function suggestWarrantyDuration(product: Product, category: Category): number | undefined {
  return category.id === product.categoryId ? category.defaultWarrantyMonths : undefined;
}
