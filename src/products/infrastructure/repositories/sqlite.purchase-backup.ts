import { dateTime } from '../../../shared/domain/value-objects/iso-date.ts';
import type { SQLiteConnection } from '../../../shared/infrastructure/sqlite/sqlite-connection.ts';

const tables = {
  categories: 'id name icon color default_warranty_months is_system created_at',
  stores: 'id name website phone email address created_at',
  products: 'id name brand model serial_number category_id store_id purchase_date purchase_amount_cents purchase_currency image_uri notes created_at updated_at',
  warranties: 'id product_id type provider duration_months start_date end_date policy_number coverage contact_phone contact_email is_archived created_at updated_at',
  claims: 'id warranty_id issue status ticket_number opened_at resolved_at resolution updated_at',
  reminders: 'id warranty_id offset_days fire_at notification_id status created_at',
  attachments: 'id owner_type owner_id kind file_uri file_name mime_type size_bytes created_at',
};
type Table = keyof typeof tables;
const order = Object.keys(tables) as Table[];

export class SQLitePurchaseBackup {
  private readonly db: SQLiteConnection;

  constructor(db: SQLiteConnection) {
    this.db = db;
  }

  async export() {
    const entries = await Promise.all(order.map(async (table) => [
      table, await this.db.getAllAsync(`SELECT ${tables[table].replaceAll(' ', ', ')} FROM ${table}`),
    ] as const));
    return JSON.stringify({ version: 1, records: Object.fromEntries(entries) }, null, 2);
  }

  async restore(contents: string) {
    const backup = JSON.parse(contents);
    if (backup?.version !== 1 || !backup.records) throw new Error('Archivo JSON no válido.');
    const inserts = order.map((table) => {
      const columns = tables[table].split(' ');
      const rows: unknown = backup.records[table];
      if (!Array.isArray(rows)) throw new Error('El respaldo está incompleto.');
      const values = rows.map((row) => columns.map((column) => {
        const value: unknown = row?.[column];
        if (value === null) return value;
        if (typeof value === 'number' && Number.isSafeInteger(value)) return value;
        if (typeof value === 'string') {
          if (column.endsWith('_at') || column.endsWith('_date')) dateTime(value);
          return value;
        }
        throw new Error('El respaldo contiene datos inválidos.');
      }));
      return { table, columns, values };
    });
    for (const table of [...order].reverse()) await this.db.execAsync(`DELETE FROM ${table}`);
    for (const { table, columns, values } of inserts) {
      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
      for (const row of values) await this.db.runAsync(sql, ...row);
    }
  }
}
