import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { FindRemindersByWarrantyIdUseCase } from '../../../../src/reminders/application/use-cases/find-reminders-by-warranty-id.use-case.ts';
import type { Reminder } from '../../../../src/reminders/domain/entities/reminder.ts';

const record: Reminder = {
  id: 'recordatorio-1',
  warrantyId: 'garantia-1',
  offsetDays: 7,
  fireAt: '2025-12-25',
  status: 'scheduled',
  createdAt: '2025-01-01',
};

describe('FindRemindersByWarrantyIdUseCase', () => {
  test('devuelve los registros para el filtro indicado', async () => {
    const findByWarrantyId = mock.fn<(warrantyId: Reminder['warrantyId']) => Promise<Reminder[]>>(async () => [record]);
    const useCase = new FindRemindersByWarrantyIdUseCase({ findByWarrantyId });

    assert.deepEqual(await useCase.execute(record.warrantyId), [record]);
    assert.deepEqual(findByWarrantyId.mock.calls.map(({ arguments: args }) => args), [[record.warrantyId]]);
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    const useCase = new FindRemindersByWarrantyIdUseCase({ findByWarrantyId: async () => [] });

    assert.deepEqual(await useCase.execute(record.warrantyId), []);
  });
});
