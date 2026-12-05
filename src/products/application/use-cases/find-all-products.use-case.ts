// Caso de uso de aplicación: lista los productos registrados.
// Da acceso al inventario para la pantalla de productos.

import type { Product } from '../../domain/entities/product.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export class FindAllProductsUseCase {
  private readonly repository: Pick<ProductRepository, 'findAll'>;

  constructor(repository: Pick<ProductRepository, 'findAll'>) {
    this.repository = repository;
  }

  async execute(): Promise<Product[]> {
    return this.repository.findAll();
  }
}
