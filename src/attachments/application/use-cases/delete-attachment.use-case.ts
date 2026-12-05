// Caso de uso de aplicación: elimina el registro de un adjunto.
// Permite retirar la referencia al archivo del registro de garantías.

import type { Attachment } from '../../domain/entities/attachment.ts';
import type { AttachmentRepository } from '../../domain/repositories/attachment.repository.ts';

export class DeleteAttachmentUseCase {
  private readonly repository: Pick<AttachmentRepository, 'deleteById'>;

  constructor(repository: Pick<AttachmentRepository, 'deleteById'>) {
    this.repository = repository;
  }

  async execute(id: Attachment['id']): Promise<void> {
    await this.repository.deleteById(id);
  }
}
