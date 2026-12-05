// Caso de uso de aplicación: actualiza los datos editables de una garantía.
// Mantiene su vínculo con el producto y recalcula el vencimiento cuando cambia la vigencia.

import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { createWarranty, type Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';

export type UpdateWarrantyInput = Omit<Warranty, 'id' | 'productId' | 'endDate' | 'createdAt' | 'updatedAt'>;

export class UpdateWarrantyUseCase {
  private readonly repository: Pick<WarrantyRepository, 'findById' | 'save'>;

  constructor(repository: Pick<WarrantyRepository, 'findById' | 'save'>) {
    this.repository = repository;
  }

  async execute(id: Warranty['id'], input: UpdateWarrantyInput, at: IsoDate): Promise<Warranty> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new RangeError('La garantía no existe.');
    }

    const data = {
      ...input,
      id: existing.id,
      productId: existing.productId,
      createdAt: existing.createdAt,
      updatedAt: at,
    };
    const coverageDatesChanged = data.startDate !== existing.startDate
      || data.durationMonths !== existing.durationMonths;
    const warranty = coverageDatesChanged
      ? createWarranty(data)
      : { ...data, endDate: existing.endDate };

    await this.repository.save(warranty);
    return warranty;
  }
}
