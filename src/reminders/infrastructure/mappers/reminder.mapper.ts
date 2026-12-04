import type { Reminder } from '../../domain/entities/reminder.ts';

export type ReminderRow = {
  id: string;
  warranty_id: string;
  offset_days: number;
  fire_at: string;
  notification_id: string | null;
  status: Reminder['status'];
  created_at: string;
};

export const ReminderMapper = {
  toDomain(row: ReminderRow): Reminder {
    return {
      id: row.id,
      warrantyId: row.warranty_id,
      offsetDays: row.offset_days,
      fireAt: row.fire_at,
      notificationId: row.notification_id ?? undefined,
      status: row.status,
      createdAt: row.created_at,
    };
  },

  toRow(reminder: Reminder): ReminderRow {
    return {
      id: reminder.id,
      warranty_id: reminder.warrantyId,
      offset_days: reminder.offsetDays,
      fire_at: reminder.fireAt,
      notification_id: reminder.notificationId ?? null,
      status: reminder.status,
      created_at: reminder.createdAt,
    };
  },
};
