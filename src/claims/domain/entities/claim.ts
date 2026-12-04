import { includesDate, type DateRange, type IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { WarrantyNotActiveError } from '../errors/warranty-not-active-error.ts';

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
  input: Omit<Claim, 'warrantyId' | 'status' | 'resolvedAt' | 'resolution'>,
  warranty: DateRange & { readonly id: string },
): Claim {
  if (!includesDate(warranty, input.openedAt)) {
    throw new WarrantyNotActiveError();
  }

  return { ...input, warrantyId: warranty.id, status: 'open' };
}
