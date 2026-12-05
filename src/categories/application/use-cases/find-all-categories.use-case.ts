// Caso de uso de aplicación: lista las categorías del catálogo.
// Proporciona las opciones de clasificación para registrar o editar productos.

import type { Category } from '../../domain/entities/category.ts';
import type { CategoryRepository } from '../../domain/repositories/category.repository.ts';

export class FindAllCategoriesUseCase {
  private readonly repository: Pick<CategoryRepository, 'findAll'>;

  constructor(repository: Pick<CategoryRepository, 'findAll'>) {
    this.repository = repository;
  }

  async execute(): Promise<Category[]> {
    return this.repository.findAll();
  }
}
