import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test, type TestContext } from 'node:test';

import type { Attachment } from '../../../../src/attachments/domain/entities/attachment.ts';
import { SQLiteAttachmentRepository } from '../../../../src/attachments/infrastructure/repositories/sqlite.attachment-repository.ts';
import { SQLiteCategoryRepository } from '../../../../src/categories/infrastructure/repositories/sqlite.category-repository.ts';
import { SQLiteClaimRepository } from '../../../../src/claims/infrastructure/repositories/sqlite.claim-repository.ts';
import { CreateAttachmentUseCase } from '../../../../src/attachments/application/use-cases/create-attachment.use-case.ts';
import { CreateProductUseCase } from '../../../../src/products/application/use-cases/create-product.use-case.ts';
import { ManagePurchasesUseCase } from '../../../../src/products/application/use-cases/manage-purchases.use-case.ts';
import { SQLitePurchaseBackup } from '../../../../src/products/infrastructure/repositories/sqlite.purchase-backup.ts';
import { SQLiteProductRepository } from '../../../../src/products/infrastructure/repositories/sqlite.product-repository.ts';
import { SQLiteReminderRepository } from '../../../../src/reminders/infrastructure/repositories/sqlite.reminder-repository.ts';
import { CreateReminderUseCase } from '../../../../src/reminders/application/use-cases/create-reminder.use-case.ts';
import type { Settings } from '../../../../src/settings/domain/entities/settings.ts';
import { SQLiteSettingsRepository } from '../../../../src/settings/infrastructure/repositories/sqlite.settings-repository.ts';
import { createMoney } from '../../../../src/shared/domain/value-objects/money.ts';
import type { SQLiteConnection } from '../../../../src/shared/infrastructure/sqlite/sqlite-connection.ts';
import { migrateSQLite } from '../../../../src/shared/infrastructure/sqlite/sqlite-schema.ts';
import { SQLiteStoreRepository } from '../../../../src/stores/infrastructure/repositories/sqlite.store-repository.ts';
import { CreateStoreUseCase } from '../../../../src/stores/application/use-cases/create-store.use-case.ts';
import { CreateWarrantyUseCase } from '../../../../src/warranties/application/use-cases/create-warranty.use-case.ts';
import { SQLiteWarrantyRepository } from '../../../../src/warranties/infrastructure/repositories/sqlite.warranty-repository.ts';

const date = '2026-03-01T10:15:00-06:00';
const category = {
  id: 'category',
  name: 'Electrónica',
  icon: 'phone',
  color: '#000',
  defaultWarrantyMonths: 12,
  isSystem: true,
  createdAt: date,
};
const store = {
  id: 'store',
  name: 'Tienda',
  website: 'https://example.com',
  phone: '123',
  email: 'info@example.com',
  address: 'Centro',
  createdAt: date,
};
const product = {
  id: 'product',
  name: "Teléfono de D'Angelo",
  brand: 'Marca',
  model: 'Modelo',
  serialNumber: 'SN1',
  categoryId: category.id,
  storeId: store.id,
  purchaseDate: '2026-03-01',
  purchasePrice: createMoney(0, 'HNL'),
  imageUri: 'file:///producto.png',
  notes: '',
  createdAt: date,
  updatedAt: date,
};
const warranty = {
  id: 'warranty',
  productId: product.id,
  type: 'extended',
  provider: 'Proveedor',
  durationMonths: 12,
  startDate: date,
  endDate: '2027-03-01',
  policyNumber: 'P1',
  coverage: 'Pantalla',
  contactPhone: '123',
  contactEmail: 'warranty@example.com',
  isArchived: true,
  createdAt: date,
  updatedAt: date,
} as const;
const claim = {
  id: 'claim',
  warrantyId: warranty.id,
  issue: 'Pantalla',
  status: 'resolved',
  ticketNumber: 'R1',
  openedAt: date,
  resolvedAt: '2026-03-03',
  resolution: 'Reemplazo',
  updatedAt: date,
} as const;
const reminder = {
  id: 'reminder',
  warrantyId: warranty.id,
  offsetDays: 15,
  fireAt: '2027-02-14',
  notificationId: 'notification',
  status: 'sent',
  createdAt: date,
} as const;

function attachment(id: string, ownerType: Attachment['ownerType'], ownerId: string): Attachment {
  return {
    id,
    ownerType,
    ownerId,
    kind: 'ticket',
    fileUri: 'file:///ticket.pdf',
    fileName: 'ticket.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 120,
    createdAt: date,
  };
}

async function setup(t: TestContext) {
  const sqlite = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
  t.after(() => sqlite.close());

  const db: SQLiteConnection = {
    async execAsync(sql) {
      sqlite.exec(sql);
    },
    async getFirstAsync<Row>(sql: string, ...parameters: (string | number | null)[]) {
      return (sqlite.prepare(sql).get(...parameters) as Row | undefined) ?? null;
    },
    async getAllAsync<Row>(sql: string, ...parameters: (string | number | null)[]) {
      return sqlite.prepare(sql).all(...parameters) as Row[];
    },
    async runAsync(sql, ...parameters) {
      return sqlite.prepare(sql).run(...parameters);
    },
  };

  await migrateSQLite(db);

  return {
    db,
    attachments: new SQLiteAttachmentRepository(db),
    categories: new SQLiteCategoryRepository(db),
    claims: new SQLiteClaimRepository(db),
    products: new SQLiteProductRepository(db),
    reminders: new SQLiteReminderRepository(db),
    settings: new SQLiteSettingsRepository(db),
    stores: new SQLiteStoreRepository(db),
    warranties: new SQLiteWarrantyRepository(db),
  };
}

test('extiende la cobertura, traslada los avisos y restaura la compra desde su respaldo', async (t) => {
  const repositories = await setup(t);
  const { db, attachments, categories, stores, products, warranties, reminders } = repositories;
  await categories.save(category);
  let sequence = 0;
  const ids = { generate: () => String(++sequence) };
  const purchases = new ManagePurchasesUseCase(repositories, {
    product: new CreateProductUseCase(products, categories, stores, ids),
    store: new CreateStoreUseCase(stores, ids),
    warranty: new CreateWarrantyUseCase(warranties, products, categories, ids),
    reminder: new CreateReminderUseCase(reminders, warranties, ids),
    receipt: new CreateAttachmentUseCase(attachments, ids),
  });
  const input = { name: 'Computadora', store: 'Tienda', date: '2026-01-31', amountCents: 10000,
    currency: 'HNL', categoryId: category.id, months: 1, offsets: [7, 30] };
  const saved = await purchases.register(input, date);
  const extended = await purchases.extend(saved.id, { months: 3, policy: 'Póliza local' }, date);
  assert.equal(extended.endDate, '2026-05-28');
  assert.deepEqual((await reminders.findByWarrantyId(extended.id)).map((item) => item.fireAt).sort(),
    ['2026-04-28', '2026-05-21']);
  assert.equal((await reminders.findAll()).filter((item) => item.status === 'cancelled').length, 2);
  await assert.rejects(purchases.extend(saved.id, { months: 6, policy: 'Otra póliza' }, date), RangeError);
  await purchases.setReminder(saved.id, 7, false, date);
  assert.equal((await reminders.findAll()).filter((item) => item.status === 'scheduled').length, 1);

  const backup = new SQLitePurchaseBackup(db);
  const stored = await products.findById(saved.id);
  const snapshot = await backup.export();
  await products.deleteById(saved.id);
  assert.equal((await purchases.list()).products.length, 0);
  await backup.restore(snapshot);
  assert.deepEqual(await products.findById(saved.id), stored);
  assert.equal((await purchases.list()).warranties.length, 2);
  await assert.rejects(backup.restore(JSON.stringify({ version: 1, records: {} })));
  assert.deepEqual(await products.findById(saved.id), stored);
});

test('guarda y actualiza productos, categorías y tiendas sin duplicar registros', async (t) => {
  const { db, categories, stores, products } = await setup(t);
  assert.equal(await products.findById(product.id), undefined);
  assert.deepEqual(await products.findAll(), []);
  await categories.save(category);
  await stores.save(store);
  await products.save(product);
  await migrateSQLite(db);

  assert.deepEqual(await categories.findById(category.id), category);
  assert.deepEqual(await stores.findById(store.id), store);
  assert.deepEqual(await products.findById(product.id), product);
  assert.deepEqual(await products.findByCategoryId(category.id), [product]);
  assert.deepEqual(await products.findByStoreId(store.id), [product]);
  assert.equal(await products.findById("' OR 1=1 --"), undefined);

  const updatedProduct = { ...product, purchasePrice: undefined, notes: undefined };
  await products.save(updatedProduct);
  assert.deepEqual(await products.findAll(), [updatedProduct]);

  await assert.rejects(categories.deleteById(category.id), /FOREIGN KEY/);
  await stores.deleteById(store.id);
  assert.deepEqual(await stores.findAll(), []);
  assert.deepEqual(await products.findByStoreId(store.id), []);
  assert.deepEqual(await products.findById(product.id), { ...updatedProduct, storeId: undefined });

  await products.deleteById(product.id);
  await categories.deleteById(category.id);
  assert.deepEqual(await products.findAll(), []);
  assert.deepEqual(await categories.findAll(), []);
});

test('restaura el estado guardado de garantías, reclamos y recordatorios', async (t) => {
  const { categories, stores, products, warranties, claims, reminders, attachments } = await setup(t);
  await categories.save(category);
  await stores.save(store);
  await products.save(product);
  await warranties.save(warranty);
  await claims.save(claim);
  await reminders.save(reminder);

  const receipt = attachment('receipt', 'claim', claim.id);
  await attachments.save(receipt);
  assert.deepEqual(await warranties.findByProductId(product.id), [warranty]);
  assert.deepEqual(await claims.findByWarrantyId(warranty.id), [claim]);
  assert.deepEqual(await reminders.findByWarrantyId(warranty.id), [reminder]);
  assert.deepEqual(await attachments.findByOwner('claim', claim.id), [receipt]);
  assert.deepEqual(await attachments.findById(receipt.id), receipt);
  await assert.rejects(attachments.save(attachment('orphan', 'product', warranty.id)), /FOREIGN KEY/);

  const updatedWarranty = { ...warranty, coverage: undefined, isArchived: false };
  const updatedClaim = { ...claim, resolution: undefined };
  const updatedReminder = { ...reminder, notificationId: undefined };
  await warranties.save(updatedWarranty);
  await claims.save(updatedClaim);
  await reminders.save(updatedReminder);
  assert.deepEqual(await warranties.findById(warranty.id), updatedWarranty);
  assert.deepEqual(await claims.findById(claim.id), updatedClaim);
  assert.deepEqual(await reminders.findById(reminder.id), updatedReminder);
  await attachments.deleteById(receipt.id);
  await reminders.deleteById(reminder.id);
  await claims.deleteById(claim.id);
  await warranties.deleteById(warranty.id);
  assert.deepEqual(await attachments.findAll(), []);
  assert.deepEqual(await reminders.findAll(), []);
  assert.deepEqual(await claims.findAll(), []);
  assert.deepEqual(await warranties.findAll(), []);
});

test('elimina el agregado completo y conserva adjuntos con otro tipo de propietario', async (t) => {
  const { db, categories, stores, products, warranties, claims, reminders, attachments } = await setup(t);
  await categories.save(category);
  await stores.save(store);
  await products.save(product);
  const otherProduct = { ...product, id: 'other-product' };
  const otherWarranty = { ...warranty, id: product.id, productId: otherProduct.id };
  await products.save(otherProduct);
  await warranties.save(otherWarranty);
  await warranties.save(warranty);
  await claims.save(claim);
  await reminders.save(reminder);

  const otherReceipt = attachment('other-receipt', 'warranty', otherWarranty.id);
  await attachments.save(otherReceipt);
  await attachments.save(attachment('product-receipt', 'product', product.id));
  await attachments.save(attachment('warranty-receipt', 'warranty', warranty.id));
  await attachments.save(attachment('claim-receipt', 'claim', claim.id));

  await db.execAsync(`
    CREATE TRIGGER block_attachment_deletion BEFORE DELETE ON attachments
    WHEN OLD.id = 'claim-receipt'
    BEGIN SELECT RAISE(ABORT, 'Borrado bloqueado'); END;
  `);
  await assert.rejects(products.deleteById(product.id), /Borrado bloqueado/);
  assert.deepEqual(await products.findById(product.id), product);
  assert.deepEqual(await warranties.findById(warranty.id), warranty);
  assert.deepEqual(await claims.findById(claim.id), claim);
  assert.deepEqual(await reminders.findById(reminder.id), reminder);
  assert.equal((await attachments.findAll()).length, 4);

  await db.execAsync('DROP TRIGGER block_attachment_deletion');
  await products.deleteById(product.id);
  await products.deleteById(product.id);
  assert.deepEqual(await products.findAll(), [otherProduct]);
  assert.deepEqual(await warranties.findAll(), [otherWarranty]);
  assert.deepEqual(await claims.findAll(), []);
  assert.deepEqual(await reminders.findAll(), []);
  assert.deepEqual(await attachments.findAll(), [otherReceipt]);
});

test('guarda una sola configuración y conserva el orden de los días de anticipación', async (t) => {
  const { db, settings } = await setup(t);
  assert.equal(await settings.get(), undefined);
  const preferences: Settings = {
    currency: 'HNL',
    locale: 'es-HN',
    reminderOffsetsDays: [30, 7, 30, 0],
    notificationsEnabled: true,
    theme: 'dark',
    expiringThresholdDays: 30,
  };

  await settings.save(preferences);
  assert.deepEqual(await settings.get(), preferences);
  await assert.rejects(settings.save({ ...preferences, reminderOffsetsDays: [NaN] }), RangeError);
  assert.deepEqual(await settings.get(), preferences);
  const updated = { ...preferences, reminderOffsetsDays: [], notificationsEnabled: false };
  await settings.save(updated);
  assert.deepEqual(await settings.get(), updated);
  const count = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM settings');
  assert.equal(count?.total, 1);
});
