import { createAttachment, type Attachment } from '../../domain/entities/attachment.ts';

export type AttachmentRow = {
  id: string;
  owner_type: Attachment['ownerType'];
  owner_id: string;
  kind: Attachment['kind'];
  file_uri: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export const AttachmentMapper = {
  toDomain(row: AttachmentRow): Attachment {
    return createAttachment({
      id: row.id,
      ownerType: row.owner_type,
      ownerId: row.owner_id,
      kind: row.kind,
      fileUri: row.file_uri,
      fileName: row.file_name,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      createdAt: row.created_at,
    });
  },

  toRow(attachment: Attachment): AttachmentRow {
    return {
      id: attachment.id,
      owner_type: attachment.ownerType,
      owner_id: attachment.ownerId,
      kind: attachment.kind,
      file_uri: attachment.fileUri,
      file_name: attachment.fileName,
      mime_type: attachment.mimeType,
      size_bytes: attachment.sizeBytes,
      created_at: attachment.createdAt,
    };
  },
};
