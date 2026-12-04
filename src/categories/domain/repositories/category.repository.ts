// Define las operaciones de persistencia de categorías.
// Permite recuperar el catálogo que clasifica los productos.

import type { Category } from '../entities/category.ts';

export interface CategoryRepository {
  findById(id: Category['id']): Promise<Category | undefined>;
  findAll(): Promise<Category[]>;
  save(category: Category): Promise<void>;
  deleteById(id: Category['id']): Promise<void>;
}
