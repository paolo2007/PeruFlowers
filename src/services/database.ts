import { open } from '@op-engineering/op-sqlite';

export const database = open({
  name: 'peruflowers.db',
});

let initialized = false;

export async function initializeDatabase(): Promise<void> {
  if (initialized) {
    return;
  }

  // Tabla de pedidos
  await database.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      customerName TEXT NOT NULL,
      phone TEXT NOT NULL,
      flowerProduct TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unitPrice REAL NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Media',
      deliveryDate TEXT,
      deliveryTime TEXT,
      deliveryLocation TEXT,
      notes TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  // Comprobar columnas existentes en pedidos
  const result = await database.execute('PRAGMA table_info(orders)');
  const columns = result.rows as Array<{ name: string }>;

  if (!columns.some(column => column.name === 'priority')) {
    await database.execute(
      "ALTER TABLE orders ADD COLUMN priority TEXT NOT NULL DEFAULT 'Media'",
    );
  }

  if (!columns.some(column => column.name === 'deliveryDate')) {
    await database.execute('ALTER TABLE orders ADD COLUMN deliveryDate TEXT');
  }

  if (!columns.some(column => column.name === 'deliveryTime')) {
    await database.execute('ALTER TABLE orders ADD COLUMN deliveryTime TEXT');
  }

  if (!columns.some(column => column.name === 'deliveryLocation')) {
    await database.execute(
      'ALTER TABLE orders ADD COLUMN deliveryLocation TEXT',
    );
  }

  // Tabla de usuarios
  await database.execute(`
    CREATE TABLE IF NOT EXISTS account (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL,
      password TEXT NOT NULL
    );
  `);

  // Agregar name a instalaciones anteriores
  const accountInfo = await database.execute('PRAGMA table_info(account)');
  const accountColumns = accountInfo.rows as Array<{ name: string }>;

  if (!accountColumns.some(column => column.name === 'name')) {
    await database.execute(
      "ALTER TABLE account ADD COLUMN name TEXT NOT NULL DEFAULT ''",
    );
  }

  // Evitar correos duplicados
  await database.execute(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_account_email
    ON account(email);
  `);

  // Crear administrador inicial
  const accountResult = await database.execute(
    'SELECT id FROM account WHERE id = 1',
  );

  if (accountResult.rows.length === 0) {
    await database.execute(
      `INSERT INTO account (id, name, email, password)
       VALUES (1, ?, ?, ?)`,
      ['Administrador', 'admin@peruflowers.com', 'PF2026'],
    );
  }

  // Tabla de productos del catálogo
  await database.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      thumbnail TEXT NOT NULL
    );
  `);

  initialized = true;
}
