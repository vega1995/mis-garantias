// Caso de uso de aplicación: lista las tiendas del catálogo.
// Proporciona las opciones de tienda para registrar o editar productos.

import type { Store } from '../../domain/entities/store.ts';
import type { StoreRepository } from '../../domain/repositories/store.repository.ts';

export class FindAllStoresUseCase {
  private readonly repository: Pick<StoreRepository, 'findAll'>;

  constructor(repository: Pick<StoreRepository, 'findAll'>) {
    this.repository = repository;
  }

  async execute(): Promise<Store[]> {
    return this.repository.findAll();
  }
}
