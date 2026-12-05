// Caso de uso de aplicación: busca un producto por su identificador.
// Recupera el registro que se muestra en el detalle del producto.

import type { Product } from '../../domain/entities/product.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export class FindProductByIdUseCase {
  private readonly repository: Pick<ProductRepository, 'findById'>;

  constructor(repository: Pick<ProductRepository, 'findById'>) {
    this.repository = repository;
  }

  async execute(id: Product['id']): Promise<Product | undefined> {
    return this.repository.findById(id);
  }
}
