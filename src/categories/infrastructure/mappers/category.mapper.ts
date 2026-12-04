import { createCategory, type Category } from '../../domain/entities/category.ts';

export type CategoryRow = {
  id: string;
  name: string;
  icon: string;
  color: string;
  default_warranty_months: number;
  is_system: 0 | 1;
  created_at: string;
};

export const CategoryMapper = {
  toDomain(row: CategoryRow): Category {
    return createCategory({
      id: row.id,
      name: row.name,
      icon: row.icon,
      color: row.color,
      defaultWarrantyMonths: row.default_warranty_months,
      isSystem: row.is_system === 1,
      createdAt: row.created_at,
    });
  },

  toRow(category: Category): CategoryRow {
    return {
      id: category.id,
      name: category.name,
      icon: category.icon,
      color: category.color,
      default_warranty_months: category.defaultWarrantyMonths,
      is_system: category.isSystem ? 1 : 0,
      created_at: category.createdAt,
    };
  },
};
