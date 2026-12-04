import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Settings } from '../../domain/entities/settings.ts';
import type { SettingsRepository } from '../../domain/repositories/settings.repository.ts';
import { SettingsMapper, type SettingsRow } from '../mappers/settings.mapper.ts';

export class SQLiteSettingsRepository implements SettingsRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async get(): Promise<Settings | undefined> {
    const row = await this.db.getFirstAsync<SettingsRow>('SELECT * FROM settings WHERE id = 1');
    return row === null ? undefined : SettingsMapper.toDomain(row);
  }

  async save(settings: Settings): Promise<void> {
    await upsertRow(this.db, 'settings', SettingsMapper.toRow(settings));
  }
}
