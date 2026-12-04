// Define las operaciones de persistencia de recordatorios.
// Permite recuperar los recordatorios asociados a una garantía.

import type { Reminder } from '../entities/reminder.ts';

export interface ReminderRepository {
  findById(id: Reminder['id']): Promise<Reminder | undefined>;
  findAll(): Promise<Reminder[]>;
  findByWarrantyId(warrantyId: Reminder['warrantyId']): Promise<Reminder[]>;
  save(reminder: Reminder): Promise<void>;
  deleteById(id: Reminder['id']): Promise<void>;
}
