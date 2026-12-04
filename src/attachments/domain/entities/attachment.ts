import type { IdGenerator } from '../../../shared/domain/id-generator';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date';

export type AttachmentOwner = 'product' | 'warranty' | 'claim';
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

export function createAttachment(input: Omit<Attachment, 'id'>, ids: IdGenerator): Attachment {
  return { ...input, id: ids.generate() };
}
