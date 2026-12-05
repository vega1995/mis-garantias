// Caso de uso de aplicación: lista las garantías de un producto.
// Acota la consulta al producto cuyo detalle se está mostrando.

import type { Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';

export class FindWarrantiesByProductIdUseCase {
  private readonly repository: Pick<WarrantyRepository, 'findByProductId'>;

  constructor(repository: Pick<WarrantyRepository, 'findByProductId'>) {
    this.repository = repository;
  }

  async execute(productId: Warranty['productId']): Promise<Warranty[]> {
    return this.repository.findByProductId(productId);
  }
}
