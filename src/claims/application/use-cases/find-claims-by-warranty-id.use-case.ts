// Caso de uso de aplicación: lista los reclamos de una garantía.
// Recupera el historial de la garantía seleccionada.

import type { Claim } from '../../domain/entities/claim.ts';
import type { ClaimRepository } from '../../domain/repositories/claim.repository.ts';

export class FindClaimsByWarrantyIdUseCase {
  private readonly repository: Pick<ClaimRepository, 'findByWarrantyId'>;

  constructor(repository: Pick<ClaimRepository, 'findByWarrantyId'>) {
    this.repository = repository;
  }

  async execute(warrantyId: Claim['warrantyId']): Promise<Claim[]> {
    return this.repository.findByWarrantyId(warrantyId);
  }
}
