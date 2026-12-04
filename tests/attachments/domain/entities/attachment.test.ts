import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createAttachment, type Attachment } from '../../../../src/attachments/domain/entities/attachment.ts';

test('conserva los datos del archivo y su propietario en una copia', () => {
  const input: Attachment = {
    id: 'attachment-1',
    ownerType: 'claim',
    ownerId: 'claim-1',
    kind: 'invoice',
    fileUri: 'file:///factura.pdf',
    fileName: 'factura.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 4096,
    createdAt: '2024-01-31',
  };

  const attachment = createAttachment(input);

  assert.deepEqual(attachment, input);
  assert.notStrictEqual(attachment, input);
});
