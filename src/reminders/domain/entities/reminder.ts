import type { IdGenerator } from '../../../shared/domain/id-generator';
import { addDays, type IsoDate } from '../../../shared/domain/value-objects/iso-date';
import type { Warranty } from '../../../warranties/domain/entities/warranty';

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
  input: Omit<Reminder, 'id' | 'warrantyId' | 'fireAt'>,
  warranty: Warranty,
  ids: IdGenerator,
): Reminder {
  const fireAt = addDays(warranty.endDate, -input.offsetDays);
  return { ...input, id: ids.generate(), warrantyId: warranty.id, fireAt };
}

export function withReminderNotificationId(reminder: Reminder, notificationId: string): Reminder {
  return { ...reminder, notificationId };
}
