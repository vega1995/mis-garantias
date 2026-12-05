import type { SQLiteConnection } from './sqlite-connection.ts';

const initialSchema = `
  CREATE TABLE categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    default_warranty_months INTEGER NOT NULL,
    is_system INTEGER NOT NULL CHECK (is_system IN (0, 1)),
    created_at TEXT NOT NULL
  );

  CREATE TABLE stores (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    website TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE products (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    serial_number TEXT,
    category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    store_id TEXT REFERENCES stores(id) ON DELETE SET NULL,
    purchase_date TEXT NOT NULL,
    purchase_amount_cents INTEGER,
    purchase_currency TEXT,
    image_uri TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    CHECK ((purchase_amount_cents IS NULL) = (purchase_currency IS NULL))
  );

  CREATE TABLE warranties (
    id TEXT PRIMARY KEY NOT NULL,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('manufacturer', 'store', 'extended')),
    provider TEXT NOT NULL,
    duration_months INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    policy_number TEXT,
    coverage TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    is_archived INTEGER NOT NULL CHECK (is_archived IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE claims (
    id TEXT PRIMARY KEY NOT NULL,
    warranty_id TEXT NOT NULL REFERENCES warranties(id) ON DELETE CASCADE,
    issue TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('open', 'in_progress', 'resolved', 'rejected')),
    ticket_number TEXT,
    opened_at TEXT NOT NULL,
    resolved_at TEXT,
    resolution TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE reminders (
    id TEXT PRIMARY KEY NOT NULL,
    warranty_id TEXT NOT NULL REFERENCES warranties(id) ON DELETE CASCADE,
    offset_days INTEGER NOT NULL,
    fire_at TEXT NOT NULL,
    notification_id TEXT,
    status TEXT NOT NULL CHECK (status IN ('scheduled', 'sent', 'cancelled')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE attachments (
    id TEXT PRIMARY KEY NOT NULL,
    owner_type TEXT NOT NULL CHECK (owner_type IN ('product', 'warranty', 'claim')),
    owner_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('ticket', 'invoice', 'policy', 'manual', 'photo')),
    file_uri TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    -- Solo la clave del tipo de propietario seleccionado tiene valor.
    product_id TEXT AS (CASE WHEN owner_type = 'product' THEN owner_id END)
      REFERENCES products(id) ON DELETE CASCADE,
    warranty_id TEXT AS (CASE WHEN owner_type = 'warranty' THEN owner_id END)
      REFERENCES warranties(id) ON DELETE CASCADE,
    claim_id TEXT AS (CASE WHEN owner_type = 'claim' THEN owner_id END)
      REFERENCES claims(id) ON DELETE CASCADE
  );

  CREATE TABLE settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    currency TEXT NOT NULL,
    locale TEXT NOT NULL,
    reminder_offsets_days TEXT NOT NULL,
    notifications_enabled INTEGER NOT NULL CHECK (notifications_enabled IN (0, 1)),
    theme TEXT NOT NULL CHECK (theme IN ('system', 'light', 'dark')),
    expiring_threshold_days INTEGER NOT NULL
  );

  CREATE INDEX products_category_idx ON products(category_id);
  CREATE INDEX products_store_idx ON products(store_id);
  CREATE INDEX warranties_product_idx ON warranties(product_id);
  CREATE INDEX claims_warranty_idx ON claims(warranty_id);
  CREATE INDEX reminders_warranty_idx ON reminders(warranty_id);
  CREATE INDEX attachments_owner_idx ON attachments(owner_type, owner_id);
  CREATE INDEX attachments_product_idx ON attachments(product_id) WHERE product_id IS NOT NULL;
  CREATE INDEX attachments_warranty_idx ON attachments(warranty_id) WHERE warranty_id IS NOT NULL;
  CREATE INDEX attachments_claim_idx ON attachments(claim_id) WHERE claim_id IS NOT NULL;
`;

export async function migrateSQLite(db: SQLiteConnection): Promise<void> {
  await db.execAsync('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await db.execAsync('BEGIN IMMEDIATE');

  try {
    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');

    switch (version?.user_version) {
      case 0:
        await db.execAsync(initialSchema);
        // Una base nueva también recibe las migraciones posteriores al esquema inicial.
        // falls through
      case 1:
        await db.execAsync(`
          ALTER TABLE settings ADD COLUMN default_warranty_months INTEGER
            CHECK (default_warranty_months BETWEEN 0 AND 120);
          PRAGMA user_version = 2;
        `);
        break;
      case 2:
        break;
      default:
        throw new Error(`Versión de SQLite de Mis Garantías no compatible: ${version?.user_version}`);
    }

    await db.execAsync('COMMIT');
  } catch (error) {
    await db.execAsync('ROLLBACK');
    throw error;
  }
}
