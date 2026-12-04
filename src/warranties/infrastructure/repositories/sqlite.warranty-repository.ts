import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Warranty } from '../../domain/entities/warranty.ts';
import type { WarrantyRepository } from '../../domain/repositories/warranty.repository.ts';
import { WarrantyMapper, type WarrantyRow } from '../mappers/warranty.mapper.ts';

export class SQLiteWarrantyRepository implements WarrantyRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Warranty['id']): Promise<Warranty | undefined> {
    const row = await this.db.getFirstAsync<WarrantyRow>('SELECT * FROM warranties WHERE id = ?', id);
    return row === null ? undefined : WarrantyMapper.toDomain(row);
  }

  async findAll(): Promise<Warranty[]> {
    const rows = await this.db.getAllAsync<WarrantyRow>('SELECT * FROM warranties');
    return rows.map(WarrantyMapper.toDomain);
  }

  async findByProductId(productId: Warranty['productId']): Promise<Warranty[]> {
    const rows = await this.db.getAllAsync<WarrantyRow>(
      'SELECT * FROM warranties WHERE product_id = ?',
      productId,
    );
    return rows.map(WarrantyMapper.toDomain);
  }

  async save(warranty: Warranty): Promise<void> {
    await upsertRow(this.db, 'warranties', WarrantyMapper.toRow(warranty));
  }

  async deleteById(id: Warranty['id']): Promise<void> {
    await this.db.runAsync('DELETE FROM warranties WHERE id = ?', id);
  }
}
