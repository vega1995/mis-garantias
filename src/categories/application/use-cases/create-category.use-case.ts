// Caso de uso de aplicación: registra una categoría personalizada.
// Añade una opción al catálogo de clasificación.

import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { createCategory, type Category } from '../../domain/entities/category.ts';
import type { CategoryRepository } from '../../domain/repositories/category.repository.ts';

export type CreateCategoryInput = Omit<Category, 'id' | 'createdAt' | 'isSystem'>;

export class CreateCategoryUseCase {
  private readonly repository: Pick<CategoryRepository, 'save'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<CategoryRepository, 'save'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.idGenerator = idGenerator;
  }

  async execute(input: CreateCategoryInput, at: IsoDate): Promise<Category> {
    const category = createCategory({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: at,
      isSystem: false,
    });

    await this.repository.save(category);
    return category;
  }
}
