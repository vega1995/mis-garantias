import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Category } from '../../domain/entities/category.ts';
import type { CategoryRepository } from '../../domain/repositories/category.repository.ts';
import { CategoryMapper, type CategoryRow } from '../mappers/category.mapper.ts';

export class SQLiteCategoryRepository implements CategoryRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Category['id']): Promise<Category | undefined> {
    const row = await this.db.getFirstAsync<CategoryRow>('SELECT * FROM categories WHERE id = ?', id);
    return row === null ? undefined : CategoryMapper.toDomain(row);
  }

  async findAll(): Promise<Category[]> {
    const rows = await this.db.getAllAsync<CategoryRow>('SELECT * FROM categories');
    return rows.map(CategoryMapper.toDomain);
  }

  async save(category: Category): Promise<void> {
    await upsertRow(this.db, 'categories', CategoryMapper.toRow(category));
  }

  async deleteById(id: Category['id']): Promise<void> {
    await this.db.runAsync('DELETE FROM categories WHERE id = ?', id);
  }
}
