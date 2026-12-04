import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createReminder, withReminderNotificationId } from '../../../../src/reminders/domain/entities/reminder.ts';

const input = { id: 'reminder-1', offsetDays: 30, status: 'scheduled', createdAt: '2024-01-31' } as const;
const warranty = { id: 'warranty-1', endDate: '2024-02-29T23:30:00-06:00' };

test('programa el recordatorio antes del vencimiento y conserva la hora y la zona', () => {
  const reminder = createReminder(input, warranty);

  assert.deepEqual(reminder, { ...input, warrantyId: warranty.id, fireAt: '2024-01-30T23:30:00-06:00' });
});

test('programa el recordatorio en el vencimiento cuando el desplazamiento es cero', () => {
  const reminder = createReminder({ ...input, offsetDays: 0 }, warranty);

  assert.equal(reminder.fireAt, warranty.endDate);
});

test('asocia la notificación en una copia y conserva el recordatorio original', () => {
  const reminder = createReminder(input, warranty);
  const updated = withReminderNotificationId(reminder, 'scheduled-1');

  assert.deepEqual(updated, { ...reminder, notificationId: 'scheduled-1' });
  assert.notStrictEqual(updated, reminder);
  assert.equal(reminder.notificationId, undefined);
});
