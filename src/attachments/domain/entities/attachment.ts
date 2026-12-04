import type { AttachmentOwner } from '../../../shared/domain/value-objects/attachment-owner.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';

export type { AttachmentOwner } from '../../../shared/domain/value-objects/attachment-owner.ts';
export type AttachmentKind = 'ticket' | 'invoice' | 'policy' | 'manual' | 'photo';

export interface Attachment {
  readonly id: string;
  readonly ownerType: AttachmentOwner;
  readonly ownerId: string;
  readonly kind: AttachmentKind;
  readonly fileUri: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly createdAt: IsoDate;
}

export function createAttachment(input: Attachment): Attachment {
  return { ...input };
}
