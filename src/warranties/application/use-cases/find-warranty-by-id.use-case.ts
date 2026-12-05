// Caso de uso de aplicación: busca una garantía por su identificador.
// Recupera el registro para consultar su cobertura y vigencia.

import type { Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';

export class FindWarrantyByIdUseCase {
  private readonly repository: Pick<WarrantyRepository, 'findById'>;

  constructor(repository: Pick<WarrantyRepository, 'findById'>) {
    this.repository = repository;
  }

  async execute(id: Warranty['id']): Promise<Warranty | undefined> {
    return this.repository.findById(id);
  }
}
