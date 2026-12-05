// Caso de uso de aplicación: lista los adjuntos por propietario.
// Usa el tipo y el identificador para distinguir propietarios con el mismo ID.

import type { Attachment } from '../../domain/entities/attachment.ts';
import type { AttachmentRepository } from '../../domain/repositories/attachment.repository.ts';

export class FindAttachmentsByOwnerUseCase {
  private readonly repository: Pick<AttachmentRepository, 'findByOwner'>;

  constructor(repository: Pick<AttachmentRepository, 'findByOwner'>) {
    this.repository = repository;
  }

  async execute(ownerType: Attachment['ownerType'], ownerId: Attachment['ownerId']): Promise<Attachment[]> {
    return this.repository.findByOwner(ownerType, ownerId);
  }
}
