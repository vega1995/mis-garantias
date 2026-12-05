// Caso de uso de aplicación: registra un adjunto de un producto, garantía o reclamo.
// Guarda la referencia a un archivo asociado a su propietario.

import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { createAttachment, type Attachment } from '../../domain/entities/attachment.ts';
import type { AttachmentRepository } from '../../domain/repositories/attachment.repository.ts';

export type CreateAttachmentInput = Omit<Attachment, 'id' | 'createdAt'>;

export class CreateAttachmentUseCase {
  private readonly repository: Pick<AttachmentRepository, 'save'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<AttachmentRepository, 'save'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.idGenerator = idGenerator;
  }

  async execute(input: CreateAttachmentInput, at: IsoDate): Promise<Attachment> {
    const attachment = createAttachment({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: at,
    });

    await this.repository.save(attachment);
    return attachment;
  }
}
