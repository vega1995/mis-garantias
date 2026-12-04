import type { IdGenerator } from '../../../shared/domain/id-generator';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date';
import { isWarrantyActive, type Warranty } from '../../../warranties/domain/entities/warranty';
import { WarrantyNotActiveError } from '../errors/warranty-not-active-error';

export type ClaimStatus = 'open' | 'in_progress' | 'resolved' | 'rejected';

export interface Claim {
  readonly id: string;
  readonly warrantyId: string;
  readonly issue: string;
  readonly status: ClaimStatus;
  readonly ticketNumber?: string;
  readonly openedAt: IsoDate;
  readonly resolvedAt?: IsoDate;
  readonly resolution?: string;
  readonly updatedAt: IsoDate;
}

export function openClaim(
  input: Omit<Claim, 'id' | 'warrantyId' | 'status' | 'resolvedAt' | 'resolution'>,
  warranty: Warranty,
  ids: IdGenerator,
): Claim {
  if (!isWarrantyActive(warranty, input.openedAt)) {
    throw new WarrantyNotActiveError();
  }

  return { ...input, id: ids.generate(), warrantyId: warranty.id, status: 'open' };
}
