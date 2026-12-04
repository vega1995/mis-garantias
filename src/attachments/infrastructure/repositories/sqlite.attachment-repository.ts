import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Attachment } from '../../domain/entities/attachment.ts';
import type { AttachmentRepository } from '../../domain/repositories/attachment.repository.ts';
import { AttachmentMapper, type AttachmentRow } from '../mappers/attachment.mapper.ts';

export class SQLiteAttachmentRepository implements AttachmentRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Attachment['id']): Promise<Attachment | undefined> {
    const row = await this.db.getFirstAsync<AttachmentRow>('SELECT * FROM attachments WHERE id = ?', id);
    return row === null ? undefined : AttachmentMapper.toDomain(row);
  }

  async findAll(): Promise<Attachment[]> {
    const rows = await this.db.getAllAsync<AttachmentRow>('SELECT * FROM attachments');
    return rows.map(AttachmentMapper.toDomain);
  }

  async findByOwner(ownerType: Attachment['ownerType'], ownerId: Attachment['ownerId']): Promise<Attachment[]> {
    const rows = await this.db.getAllAsync<AttachmentRow>(
      'SELECT * FROM attachments WHERE owner_type = ? AND owner_id = ?',
      ownerType, ownerId,
    );
    return rows.map(AttachmentMapper.toDomain);
  }

  async save(attachment: Attachment): Promise<void> {
    await upsertRow(this.db, 'attachments', AttachmentMapper.toRow(attachment));
  }

  async deleteById(id: Attachment['id']): Promise<void> {
    await this.db.runAsync('DELETE FROM attachments WHERE id = ?', id);
  }
}
