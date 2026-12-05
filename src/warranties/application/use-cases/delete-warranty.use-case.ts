// Caso de uso de aplicación: elimina una garantía.
// Delega el borrado del registro en el repositorio de garantías.

import type { Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';

export class DeleteWarrantyUseCase {
  private readonly repository: Pick<WarrantyRepository, 'deleteById'>;

  constructor(repository: Pick<WarrantyRepository, 'deleteById'>) {
    this.repository = repository;
  }

  async execute(id: Warranty['id']): Promise<void> {
    await this.repository.deleteById(id);
  }
}
