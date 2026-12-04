import type { Attachment } from '../../../attachments/domain/entities/attachment';
import type { Claim } from '../../../claims/domain/entities/claim';
import type { Reminder } from '../../../reminders/domain/entities/reminder';
import type { Warranty } from '../../../warranties/domain/entities/warranty';
import type { Product } from '../entities/product';

interface ProductDependencies {
  readonly warranties: readonly Pick<Warranty, 'id' | 'productId'>[];
  readonly reminders: readonly Pick<Reminder, 'id' | 'warrantyId'>[];
  readonly claims: readonly Pick<Claim, 'id' | 'warrantyId'>[];
  readonly attachments: readonly Pick<Attachment, 'id' | 'ownerType' | 'ownerId'>[];
}

export function planProductDeletion(productId: Product['id'], related: ProductDependencies) {
  const warrantyIds = new Set(
    related.warranties.filter((warranty) => warranty.productId === productId).map(({ id }) => id),
  );
  const claimIds = new Set(
    related.claims.filter((claim) => warrantyIds.has(claim.warrantyId)).map(({ id }) => id),
  );
  const owners: Record<Attachment['ownerType'], ReadonlySet<string>> = {
    product: new Set([productId]),
    warranty: warrantyIds,
    claim: claimIds,
  };

  return {
    productId,
    warrantyIds: [...warrantyIds],
    reminderIds: related.reminders
      .filter((reminder) => warrantyIds.has(reminder.warrantyId))
      .map(({ id }) => id),
    claimIds: [...claimIds],
    attachmentIds: related.attachments
      .filter((attachment) => owners[attachment.ownerType].has(attachment.ownerId))
      .map(({ id }) => id),
  };
}
