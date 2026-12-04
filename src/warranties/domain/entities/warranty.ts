import type { Settings } from '../../../settings/domain/entities/settings';
import type { IdGenerator } from '../../../shared/domain/id-generator';
import {
  addDays,
  addMonths,
  dateTime,
  isDateOnly,
  type IsoDate,
} from '../../../shared/domain/value-objects/iso-date';

export type WarrantyType = 'manufacturer' | 'store' | 'extended';

export interface Warranty {
  readonly id: string;
  readonly productId: string;
  readonly type: WarrantyType;
  readonly provider: string;
  readonly startDate: IsoDate;
  readonly durationMonths: number;
  readonly endDate: IsoDate;
  readonly policyNumber?: string;
  readonly coverage?: string;
  readonly contactPhone?: string;
  readonly contactEmail?: string;
  readonly isArchived: boolean;
  readonly createdAt: IsoDate;
  readonly updatedAt: IsoDate;
}

export function createWarranty(input: Omit<Warranty, 'id' | 'endDate'>, ids: IdGenerator): Warranty {
  const endDate = addMonths(input.startDate, input.durationMonths);
  return { ...input, id: ids.generate(), endDate };
}

export function isWarrantyActive(warranty: Warranty, at: IsoDate): boolean {
  const currentTime = dateTime(at);
  if (currentTime < dateTime(warranty.startDate)) {
    return false;
  }

  if (isDateOnly(warranty.endDate)) {
    return currentTime < dateTime(addDays(warranty.endDate, 1));
  }

  return currentTime <= dateTime(warranty.endDate);
}

export function isWarrantyExpiring(
  warranty: Warranty,
  settings: Pick<Settings, 'expiringThresholdDays'>,
  at: IsoDate,
): boolean {
  return isWarrantyActive(warranty, at)
    && dateTime(warranty.endDate) <= dateTime(addDays(at, settings.expiringThresholdDays));
}
