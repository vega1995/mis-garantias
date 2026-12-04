import type { AttachmentRepository } from './attachments/domain/repositories/attachment.repository.ts';
import { SQLiteAttachmentRepository } from './attachments/infrastructure/repositories/sqlite.attachment-repository.ts';
import type { CategoryRepository } from './categories/domain/repositories/category.repository.ts';
import { SQLiteCategoryRepository } from './categories/infrastructure/repositories/sqlite.category-repository.ts';
import type { ClaimRepository } from './claims/domain/repositories/claim.repository.ts';
import { SQLiteClaimRepository } from './claims/infrastructure/repositories/sqlite.claim-repository.ts';
import type { ProductRepository } from './products/domain/repositories/product.repository.ts';
import { SQLiteProductRepository } from './products/infrastructure/repositories/sqlite.product-repository.ts';
import type { ReminderRepository } from './reminders/domain/repositories/reminder.repository.ts';
import { SQLiteReminderRepository } from './reminders/infrastructure/repositories/sqlite.reminder-repository.ts';
import type { SettingsRepository } from './settings/domain/repositories/settings.repository.ts';
import { SQLiteSettingsRepository } from './settings/infrastructure/repositories/sqlite.settings-repository.ts';
import { migrateSQLite } from './shared/infrastructure/sqlite/sqlite-schema.ts';
import type { StoreRepository } from './stores/domain/repositories/store.repository.ts';
import { SQLiteStoreRepository } from './stores/infrastructure/repositories/sqlite.store-repository.ts';
import type { WarrantyRepository } from './warranties/domain/repositories/warranty.repository.ts';
import { SQLiteWarrantyRepository } from './warranties/infrastructure/repositories/sqlite.warranty-repository.ts';

interface Repositories {
  attachments: AttachmentRepository;
  categories: CategoryRepository;
  claims: ClaimRepository;
  products: ProductRepository;
  reminders: ReminderRepository;
  settings: SettingsRepository;
  stores: StoreRepository;
  warranties: WarrantyRepository;
}

let repositories: Promise<Repositories> | undefined;

async function openRepositories(): Promise<Repositories> {
  const { openDatabaseAsync } = await import('expo-sqlite');
  const db = await openDatabaseAsync('mis-garantias.db');

  try {
    await migrateSQLite(db);
  } catch (error) {
    await db.closeAsync();
    throw error;
  }

  return {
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

export function getRepositories(): Promise<Repositories> {
  repositories ??= openRepositories().catch((error: unknown) => {
    repositories = undefined;
    throw error;
  });

  return repositories;
}
