import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindAttachmentsByOwnerUseCase } from '../../../../src/attachments/application/use-cases/find-attachments-by-owner.use-case.ts';
import type { Attachment } from '../../../../src/attachments/domain/entities/attachment.ts';

const record: Attachment = {
  id: 'adjunto-1',
  ownerType: 'product',
  ownerId: 'producto-1',
  kind: 'ticket',
  fileUri: 'file:///ticket.pdf',
  fileName: 'ticket.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 128,
  createdAt: '2025-01-01',
};

describe('FindAttachmentsByOwnerUseCase', () => {
  test('devuelve los registros para el filtro indicado', async () => {
    const findByOwner = mock.fn<(ownerType: Attachment['ownerType'], ownerId: Attachment['ownerId']) => Promise<Attachment[]>>(async () => [record]);
    const useCase = new FindAttachmentsByOwnerUseCase({ findByOwner });

    assert.deepEqual(await useCase.execute(record.ownerType, record.ownerId), [record]);
    assert.deepEqual(findByOwner.mock.calls.map(({ arguments: args }) => args), [[record.ownerType, record.ownerId]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindAttachmentsByOwnerUseCase({ findByOwner: async () => [] });

    assert.deepEqual(await useCase.execute(record.ownerType, record.ownerId), []);
  });
});
