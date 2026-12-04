import { upsertRow, type SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';
import type { Product } from '../../domain/entities/product.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';
import { ProductMapper, type ProductRow } from '../mappers/product.mapper.ts';

export class SQLiteProductRepository implements ProductRepository {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async findById(id: Product['id']): Promise<Product | undefined> {
    const row = await this.db.getFirstAsync<ProductRow>('SELECT * FROM products WHERE id = ?', id);
    return row === null ? undefined : ProductMapper.toDomain(row);
  }

  async findAll(): Promise<Product[]> {
    const rows = await this.db.getAllAsync<ProductRow>('SELECT * FROM products');
    return rows.map(ProductMapper.toDomain);
  }

  async findByCategoryId(categoryId: Product['categoryId']): Promise<Product[]> {
    const rows = await this.db.getAllAsync<ProductRow>(
      'SELECT * FROM products WHERE category_id = ?',
      categoryId,
    );
    return rows.map(ProductMapper.toDomain);
  }

  async findByStoreId(storeId: NonNullable<Product['storeId']>): Promise<Product[]> {
    const rows = await this.db.getAllAsync<ProductRow>(
      'SELECT * FROM products WHERE store_id = ?',
      storeId,
    );
    return rows.map(ProductMapper.toDomain);
  }

  async save(product: Product): Promise<void> {
    await upsertRow(this.db, 'products', ProductMapper.toRow(product));
  }

  async deleteById(id: Product['id']): Promise<void> {
    // Las claves foráneas eliminan el agregado en la misma sentencia.
    await this.db.runAsync('DELETE FROM products WHERE id = ?', id);
  }
}
