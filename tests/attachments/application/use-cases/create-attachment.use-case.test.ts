import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { CreateAttachmentUseCase, type CreateAttachmentInput } from '../../../../src/attachments/application/use-cases/create-attachment.use-case.ts';
import type { Attachment } from '../../../../src/attachments/domain/entities/attachment.ts';

const input: CreateAttachmentInput = {
  ownerType: 'claim',
  ownerId: 'reclamo-1',
  kind: 'photo',
  fileUri: 'file:///evidencia.jpg',
  fileName: 'evidencia.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 128,
};
const id = 'registro-1';
const at = '2025-01-01';

describe('CreateAttachmentUseCase', () => {
  test('genera el ID, asigna la fecha y guarda la entidad devuelta', async () => {
    const save = mock.fn<(record: Attachment) => Promise<void>>(async () => undefined);
    const useCase = new CreateAttachmentUseCase({ save }, { generate: () => id });

    const record = await useCase.execute(input, at);

    assert.deepEqual(record, { ...input, id, createdAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[record]]);
  });

  test('propaga el fallo de guardado', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new CreateAttachmentUseCase({ save: async () => { throw failure; } }, { generate: () => id });

    await assert.rejects(useCase.execute(input, at), (error) => error === failure);
  });
});
