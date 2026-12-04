import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Claim } from '../../domain/entities/claim.ts';
import type { ClaimRepository } from '../../domain/repositories/claim.repository.ts';
import { ClaimMapper, type ClaimRow } from '../mappers/claim.mapper.ts';

export class SQLiteClaimRepository implements ClaimRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Claim['id']): Promise<Claim | undefined> {
    const row = await this.db.getFirstAsync<ClaimRow>('SELECT * FROM claims WHERE id = ?', id);
    return row === null ? undefined : ClaimMapper.toDomain(row);
  }

  async findAll(): Promise<Claim[]> {
    const rows = await this.db.getAllAsync<ClaimRow>('SELECT * FROM claims');
    return rows.map(ClaimMapper.toDomain);
  }

  async findByWarrantyId(warrantyId: Claim['warrantyId']): Promise<Claim[]> {
    const rows = await this.db.getAllAsync<ClaimRow>(
      'SELECT * FROM claims WHERE warranty_id = ?',
      warrantyId,
    );
    return rows.map(ClaimMapper.toDomain);
  }

  async save(claim: Claim): Promise<void> {
    await upsertRow(this.db, 'claims', ClaimMapper.toRow(claim));
  }

  async deleteById(id: Claim['id']): Promise<void> {
    await this.db.runAsync('DELETE FROM claims WHERE id = ?', id);
  }
}
