// Caso de uso de aplicación: elimina un producto con sus registros dependientes.
// Delega el borrado del agregado en la operación atómica del repositorio.

import type { Product } from '../../domain/entities/product.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export class DeleteProductUseCase {
  private readonly repository: Pick<ProductRepository, 'deleteById'>;

  constructor(repository: Pick<ProductRepository, 'deleteById'>) {
    this.repository = repository;
  }

  async execute(id: Product['id']): Promise<void> {
    await this.repository.deleteById(id);
  }
}
