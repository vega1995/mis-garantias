import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Store } from '../../domain/entities/store.ts';
import type { StoreRepository } from '../../domain/repositories/store.repository.ts';
import { StoreMapper, type StoreRow } from '../mappers/store.mapper.ts';

export class SQLiteStoreRepository implements StoreRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Store['id']): Promise<Store | undefined> {
    const row = await this.db.getFirstAsync<StoreRow>('SELECT * FROM stores WHERE id = ?', id);
    return row === null ? undefined : StoreMapper.toDomain(row);
  }

  async findAll(): Promise<Store[]> {
    const rows = await this.db.getAllAsync<StoreRow>('SELECT * FROM stores');
    return rows.map(StoreMapper.toDomain);
  }

  async save(store: Store): Promise<void> {
    await upsertRow(this.db, 'stores', StoreMapper.toRow(store));
  }

  async deleteById(id: Store['id']): Promise<void> {
    await this.db.runAsync('DELETE FROM stores WHERE id = ?', id);
  }
}
