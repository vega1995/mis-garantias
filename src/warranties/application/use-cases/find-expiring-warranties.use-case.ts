// Caso de uso de aplicación: consulta las garantías próximas a vencer.
// Aplica el umbral configurado a las garantías visibles y vigentes.

import type { Settings } from '../../../settings/domain/entities/settings.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { isWarrantyExpiring, type Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';

export class FindExpiringWarrantiesUseCase {
  private readonly repository: Pick<WarrantyRepository, 'findAll'>;

  constructor(repository: Pick<WarrantyRepository, 'findAll'>) {
    this.repository = repository;
  }

  async execute(at: IsoDate, settings: Pick<Settings, 'expiringThresholdDays'>): Promise<Warranty[]> {
    const warranties = await this.repository.findAll();
    return warranties.filter((warranty) => !warranty.isArchived && isWarrantyExpiring(warranty, settings, at));
  }
}
