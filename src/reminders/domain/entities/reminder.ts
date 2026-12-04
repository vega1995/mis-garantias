import { addDays, type IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';

export type ReminderStatus = 'scheduled' | 'sent' | 'cancelled';

export interface Reminder {
  readonly id: string;
  readonly warrantyId: string;
  readonly offsetDays: number;
  readonly fireAt: IsoDate;
  readonly notificationId?: string;
  readonly status: ReminderStatus;
  readonly createdAt: IsoDate;
}

export function createReminder(
  input: Omit<Reminder, 'warrantyId' | 'fireAt'>,
  warranty: { readonly id: string; readonly endDate: IsoDate },
): Reminder {
  const fireAt = addDays(warranty.endDate, -input.offsetDays);
  return { ...input, warrantyId: warranty.id, fireAt };
}

export function withReminderNotificationId(reminder: Reminder, notificationId: string): Reminder {
  return { ...reminder, notificationId };
}
