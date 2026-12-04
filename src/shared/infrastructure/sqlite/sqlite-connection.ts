type SQLiteValue = string | number | null;

/** Operaciones asíncronas de Expo SQLite que necesitan los repositorios. */
export interface SQLiteConnection {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<Row>(sql: string, ...parameters: SQLiteValue[]): Promise<Row | null>;
  getAllAsync<Row>(sql: string, ...parameters: SQLiteValue[]): Promise<Row[]>;
  runAsync(sql: string, ...parameters: SQLiteValue[]): Promise<unknown>;
}

export async function upsertRow(
  db: SQLiteConnection,
  table: string,
  row: Record<string, SQLiteValue> & { id: SQLiteValue },
): Promise<void> {
  // La tabla y las columnas provienen de los repositorios y sus mappers.
  const columns = Object.keys(row);
  const placeholders = columns.map(() => '?');
  const updates = columns.filter((column) => column !== 'id')
    .map((column) => `${column} = excluded.${column}`);

  await db.runAsync(
    `INSERT INTO ${table} (${columns.join(', ')})
     VALUES (${placeholders.join(', ')})
     ON CONFLICT(id) DO UPDATE SET ${updates.join(', ')}`,
    ...Object.values(row),
  );
}
