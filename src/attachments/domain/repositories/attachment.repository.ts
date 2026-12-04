// Define las operaciones de persistencia de los registros de adjuntos.
// Identifica al propietario por su tipo y su ID para distinguir entidades con el mismo ID.

import type { Attachment } from '../entities/attachment.ts';

export interface AttachmentRepository {
  findById(id: Attachment['id']): Promise<Attachment | undefined>;
  findAll(): Promise<Attachment[]>;
  findByOwner(ownerType: Attachment['ownerType'], ownerId: Attachment['ownerId']): Promise<Attachment[]>;
  save(attachment: Attachment): Promise<void>;
  deleteById(id: Attachment['id']): Promise<void>;
}
