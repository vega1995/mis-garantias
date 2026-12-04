import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Reminder } from '../../domain/entities/reminder.ts';
import type { ReminderRepository } from '../../domain/repositories/reminder.repository.ts';
import { ReminderMapper, type ReminderRow } from '../mappers/reminder.mapper.ts';

export class SQLiteReminderRepository implements ReminderRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Reminder['id']): Promise<Reminder | undefined> {
    const row = await this.db.getFirstAsync<ReminderRow>('SELECT * FROM reminders WHERE id = ?', id);
    return row === null ? undefined : ReminderMapper.toDomain(row);
  }

  async findAll(): Promise<Reminder[]> {
    const rows = await this.db.getAllAsync<ReminderRow>('SELECT * FROM reminders');
    return rows.map(ReminderMapper.toDomain);
  }

  async findByWarrantyId(warrantyId: Reminder['warrantyId']): Promise<Reminder[]> {
    const rows = await this.db.getAllAsync<ReminderRow>(
      'SELECT * FROM reminders WHERE warranty_id = ?',
      warrantyId,
    );
    return rows.map(ReminderMapper.toDomain);
  }

  async save(reminder: Reminder): Promise<void> {
    await upsertRow(this.db, 'reminders', ReminderMapper.toRow(reminder));
  }

  async deleteById(id: Reminder['id']): Promise<void> {
    await this.db.runAsync('DELETE FROM reminders WHERE id = ?', id);
  }
}
