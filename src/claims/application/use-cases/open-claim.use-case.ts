// Caso de uso de aplicación: abre un reclamo vinculado a una garantía.
// Verifica la vigencia con la regla de dominio antes de guardar el reclamo.

import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import type { WarrantyRepository } from '../../../warranties/domain/repositories/warranty.repository.ts';
import { openClaim, type Claim } from '../../domain/entities/claim.ts';
import type { ClaimRepository } from '../../domain/repositories/claim.repository.ts';

export type OpenClaimInput = Pick<Claim, 'warrantyId' | 'issue' | 'ticketNumber'>;

export class OpenClaimUseCase {
  private readonly repository: Pick<ClaimRepository, 'save'>;
  private readonly warranties: Pick<WarrantyRepository, 'findById'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<ClaimRepository, 'save'>,
    warranties: Pick<WarrantyRepository, 'findById'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.warranties = warranties;
    this.idGenerator = idGenerator;
  }

  async execute(input: OpenClaimInput, at: IsoDate): Promise<Claim> {
    const { warrantyId, ...details } = input;
    const warranty = await this.warranties.findById(warrantyId);
    if (!warranty) {
      throw new RangeError('La garantía del reclamo no existe.');
    }

    const claim = openClaim({
      ...details,
      id: this.idGenerator.generate(),
      openedAt: at,
      updatedAt: at,
    }, warranty);

    await this.repository.save(claim);
    return claim;
  }
}
