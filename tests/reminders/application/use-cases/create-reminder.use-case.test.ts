import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { CreateReminderUseCase } from '../../../../src/reminders/application/use-cases/create-reminder.use-case.ts';
import type { Reminder } from '../../../../src/reminders/domain/entities/reminder.ts';
import type { Warranty } from '../../../../src/warranties/domain/entities/warranty.ts';

const warranty: Warranty = {
  id: 'garantia-1',
  productId: 'producto-1',
  type: 'store',
  provider: 'Comercio',
  durationMonths: 1,
  startDate: '2024-01-31',
  endDate: '2024-02-29',
  isArchived: false,
  createdAt: '2024-01-31',
  updatedAt: '2024-01-31',
};
const input = { warrantyId: warranty.id, offsetDays: 7 };

function setup() {
  const save = mock.fn<(reminder: Reminder) => Promise<void>>(async () => undefined);
  const useCase = new CreateReminderUseCase(
    { save },
    { findById: async (id) => id === warranty.id ? warranty : undefined },
    { generate: () => 'recordatorio-1' },
  );
  return { useCase, save };
}

describe('CreateReminderUseCase', () => {
  test('calcula la fecha del aviso y guarda el recordatorio', async () => {
    const { useCase, save } = setup();
    const at = '2024-01-31';

    const result = await useCase.execute(input, at);

    assert.deepEqual(result, { ...input, id: 'recordatorio-1', status: 'scheduled', fireAt: '2024-02-22', createdAt: at });
    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[result]]);
  });

  test('rechaza una anticipación fraccionaria sin guardar', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute({ ...input, offsetDays: 1.5 }, '2024-01-31'), RangeError);
    assert.equal(save.mock.callCount(), 0);
  });

  test('rechaza una garantía inexistente sin guardar', async () => {
    const { useCase, save } = setup();

    await assert.rejects(useCase.execute({ ...input, warrantyId: 'ausente' }, '2024-01-31'), {
      name: 'RangeError',
      message: 'La garantía del recordatorio no existe.',
    });
    assert.equal(save.mock.callCount(), 0);
  });
});
