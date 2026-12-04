import type { AttachmentOwner } from '../../../shared/domain/value-objects/attachment-owner.ts';
import type { Product } from '../entities/product.ts';

interface ProductDependencies {
  readonly warranties: readonly { readonly id: string; readonly productId: string }[];
  readonly reminders: readonly { readonly id: string; readonly warrantyId: string }[];
  readonly claims: readonly { readonly id: string; readonly warrantyId: string }[];
  readonly attachments: readonly {
    readonly id: string;
    readonly ownerType: AttachmentOwner;
    readonly ownerId: string;
  }[];
}

export function planProductDeletion(productId: Product['id'], related: ProductDependencies) {
  const warrantyIds = new Set(
    related.warranties.filter((warranty) => warranty.productId === productId).map(({ id }) => id),
  );
  const claimIds = new Set(
    related.claims.filter((claim) => warrantyIds.has(claim.warrantyId)).map(({ id }) => id),
  );
  const owners: Record<AttachmentOwner, ReadonlySet<string>> = {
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
