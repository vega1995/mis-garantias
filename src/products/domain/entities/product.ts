import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import type { Money } from '../../../shared/domain/value-objects/money.ts';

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

export function createProduct(input: Product): Product {
  return { ...input };
}

export function suggestWarrantyDuration(
  product: Product,
  category: { readonly id: string; readonly defaultWarrantyMonths: number },
): number | undefined {
  return category.id === product.categoryId ? category.defaultWarrantyMonths : undefined;
}
