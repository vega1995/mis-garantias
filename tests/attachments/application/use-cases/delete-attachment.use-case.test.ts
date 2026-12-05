import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { DeleteAttachmentUseCase } from '../../../../src/attachments/application/use-cases/delete-attachment.use-case.ts';

describe('DeleteAttachmentUseCase', () => {
  test('delega el borrado al repositorio con el ID indicado', async () => {
    const deleteById = mock.fn<(id: string) => Promise<void>>(async () => undefined);
    const useCase = new DeleteAttachmentUseCase({ deleteById });

    await useCase.execute('adjunto-1');

    assert.deepEqual(deleteById.mock.calls.map(({ arguments: args }) => args), [['adjunto-1']]);
  });

  test('propaga el fallo de persistencia', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new DeleteAttachmentUseCase({ deleteById: async () => { throw failure; } });

    await assert.rejects(useCase.execute('adjunto-1'), (error) => error === failure);
  });
});
