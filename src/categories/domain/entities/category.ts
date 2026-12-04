import type { IdGenerator } from '../../../shared/domain/id-generator';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date';

export const systemCategoryNames = ['Electrónica', 'Hogar', 'Electrodomésticos', 'Vehículos'] as const;

export interface Category {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly color: string;
  readonly defaultWarrantyMonths: number;
  readonly isSystem: boolean;
  readonly createdAt: IsoDate;
}

export function createCategory(input: Omit<Category, 'id'>, ids: IdGenerator): Category {
  return { ...input, id: ids.generate() };
}
