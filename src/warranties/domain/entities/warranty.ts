import {
  addDays,
  addMonths,
  dateTime,
  includesDate,
  type DateRange,
  type IsoDate,
} from '../../../shared/domain/value-objects/iso-date.ts';

export type WarrantyType = 'manufacturer' | 'store' | 'extended';

export interface Warranty extends DateRange {
  readonly id: string;
  readonly productId: string;
  readonly type: WarrantyType;
  readonly provider: string;
  readonly durationMonths: number;
  readonly policyNumber?: string;
  readonly coverage?: string;
  readonly contactPhone?: string;
  readonly contactEmail?: string;
  readonly isArchived: boolean;
  readonly createdAt: IsoDate;
  readonly updatedAt: IsoDate;
}

export function createWarranty(input: Omit<Warranty, 'endDate'>): Warranty {
  if (input.durationMonths < 0) {
    throw new RangeError('La duración de la garantía no puede ser negativa.');
  }

  const endDate = addMonths(input.startDate, input.durationMonths);
  return { ...input, endDate };
}

export function isWarrantyActive(warranty: Warranty, at: IsoDate): boolean {
  return includesDate(warranty, at);
}

export function lastCoverage(warranties: readonly Warranty[]): Warranty | undefined {
  return warranties.filter((warranty) => !warranty.isArchived).reduce<Warranty | undefined>(
    (last, current) => !last || dateTime(current.endDate) >= dateTime(last.endDate) ? current : last,
    undefined,
  );
}

export function isWarrantyExpiring(
  warranty: Warranty,
  settings: { readonly expiringThresholdDays: number },
  at: IsoDate,
): boolean {
  return isWarrantyActive(warranty, at)
    && dateTime(warranty.endDate) <= dateTime(addDays(at, settings.expiringThresholdDays));
}
