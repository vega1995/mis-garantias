import { CreateAttachmentUseCase } from '@/attachments/application/use-cases/create-attachment.use-case';
import { SQLiteAttachmentRepository } from '@/attachments/infrastructure/repositories/sqlite.attachment-repository';
import { SQLiteCategoryRepository } from '@/categories/infrastructure/repositories/sqlite.category-repository';
import { SQLiteClaimRepository } from '@/claims/infrastructure/repositories/sqlite.claim-repository';
import { createClaimPdf } from '@/claims/infrastructure/documents/create-claim-pdf';
import { CreateProductUseCase } from '@/products/application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '@/products/application/use-cases/delete-product.use-case';
import { ManagePurchasesUseCase, type PurchaseInput, type Receipt, type PurchaseExtension } from '@/products/application/use-cases/manage-purchases.use-case';
import { SQLitePurchaseBackup } from '@/products/infrastructure/repositories/sqlite.purchase-backup';
import { SQLiteProductRepository } from '@/products/infrastructure/repositories/sqlite.product-repository';
import { exampleCategories, examplePurchases } from '@/products/presentation/constants/purchase-examples';
import { CreateReminderUseCase } from '@/reminders/application/use-cases/create-reminder.use-case';
import { SQLiteReminderRepository } from '@/reminders/infrastructure/repositories/sqlite.reminder-repository';
import { GetSettingsUseCase } from '@/settings/application/use-cases/get-settings.use-case';
import { SaveSettingsUseCase } from '@/settings/application/use-cases/save-settings.use-case';
import type { Settings } from '@/settings/domain/entities/settings';
import { SQLiteSettingsRepository } from '@/settings/infrastructure/repositories/sqlite.settings-repository';
import { defaultSettings } from '@/settings/presentation/constants/default-settings';
import { readBackup, shareFile } from '@/shared/infrastructure/files/device-files';
import { deviceIdGenerator } from '@/shared/infrastructure/id-generator';
import { migrateSQLite } from '@/shared/infrastructure/sqlite/sqlite-schema';
import { CreateStoreUseCase } from '@/stores/application/use-cases/create-store.use-case';
import { SQLiteStoreRepository } from '@/stores/infrastructure/repositories/sqlite.store-repository';
import { CreateWarrantyUseCase } from '@/warranties/application/use-cases/create-warranty.use-case';
import { SQLiteWarrantyRepository } from '@/warranties/infrastructure/repositories/sqlite.warranty-repository';

async function openWorkspace() {
  const { openDatabaseAsync } = await import('expo-sqlite');
  const db = await openDatabaseAsync('mis-garantias.db');
  try {
    await migrateSQLite(db);
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
  const repositories = {
    attachments: new SQLiteAttachmentRepository(db),
    categories: new SQLiteCategoryRepository(db),
    claims: new SQLiteClaimRepository(db),
    products: new SQLiteProductRepository(db),
    reminders: new SQLiteReminderRepository(db),
    settings: new SQLiteSettingsRepository(db),
    stores: new SQLiteStoreRepository(db),
    warranties: new SQLiteWarrantyRepository(db),
  };
  const { products, categories, stores, warranties, reminders, attachments, settings } = repositories;
  const ids = deviceIdGenerator;
  const purchases = new ManagePurchasesUseCase(repositories, {
    product: new CreateProductUseCase(products, categories, stores, ids),
    store: new CreateStoreUseCase(stores, ids),
    warranty: new CreateWarrantyUseCase(warranties, products, categories, ids),
    reminder: new CreateReminderUseCase(reminders, warranties, ids),
    receipt: new CreateAttachmentUseCase(attachments, ids),
  });
  return {
    db, repositories, purchases,
    getSettings: new GetSettingsUseCase(settings),
    saveSettings: new SaveSettingsUseCase(settings),
    deleteProduct: new DeleteProductUseCase(products),
    backup: new SQLitePurchaseBackup(db),
  };
}

type Workspace = Awaited<ReturnType<typeof openWorkspace>>;
let workspacePromise: Promise<Workspace> | undefined;

function getWorkspace() {
  workspacePromise ??= openWorkspace().catch((error: unknown) => {
    workspacePromise = undefined;
    throw error;
  });
  return workspacePromise;
}

export async function getRepositories() {
  return (await getWorkspace()).repositories;
}

let pending: Promise<unknown> = Promise.resolve();

function run<T>(operation: (workspace: Workspace) => Promise<T>, write = false): Promise<T> {
  const result = pending.then(async () => {
    const workspace = await getWorkspace();
    if (!write) return operation(workspace);
    await workspace.db.execAsync('BEGIN IMMEDIATE');
    try {
      const value = await operation(workspace);
      await workspace.db.execAsync('COMMIT');
      return value;
    } catch (error) {
      await workspace.db.execAsync('ROLLBACK');
      throw error;
    }
  });
  pending = result.catch(() => undefined);
  return result;
}

async function addExampleCategories({ repositories }: Workspace) {
  for (const category of exampleCategories) {
    if (!await repositories.categories.findById(category.id)) {
      await repositories.categories.save({
        ...category, color: '#ECE7DC', defaultWarrantyMonths: 12, isSystem: true, createdAt: '2026-11-19',
      });
    }
  }
}

async function addExamples({ purchases }: Workspace) {
  for (const input of examplePurchases) await purchases.register(input, '2026-11-19');
}

let initialized: Promise<void> | undefined;
function initialize() {
  initialized ??= run(async (workspace) => {
    const settings = await workspace.getSettings.execute();
    await addExampleCategories(workspace);
    if (settings) return;
    if (!(await workspace.repositories.products.findAll()).length) await addExamples(workspace);
    await workspace.saveSettings.execute(defaultSettings);
  }, true).catch((error: unknown) => {
    initialized = undefined;
    throw error;
  });
  return initialized;
}

export const appServices = {
  purchases: {
    async list() {
      await initialize();
      return run(({ purchases }) => purchases.list());
    },
    register: (input: PurchaseInput, at: string) => run(({ purchases }) => purchases.register(input, at), true),
    extend: (id: string, extension: PurchaseExtension, at: string) =>
      run(({ purchases }) => purchases.extend(id, extension, at), true),
    setReminder: (id: string, days: number, enabled: boolean, at: string) =>
      run(({ purchases }) => purchases.setReminder(id, days, enabled, at), true),
    attach: (id: string, receipt: Receipt, at: string) =>
      run(({ purchases }) => purchases.attach(id, receipt, at), true),
    remove: (id: string) => run(({ deleteProduct }) => deleteProduct.execute(id), true),
    resetExamples: () => run(async (workspace) => {
      for (const product of await workspace.repositories.products.findAll()) {
        await workspace.deleteProduct.execute(product.id);
      }
      await addExamples(workspace);
    }, true),
    backup: () => run(({ backup }) => backup.export()),
    restore: (contents: string) => run(async (workspace) => {
      await workspace.backup.restore(contents);
      await addExampleCategories(workspace);
      await workspace.purchases.list();
    }, true),
  },
  settings: {
    async get() {
      await initialize();
      return run(async ({ getSettings }) => await getSettings.execute() ?? defaultSettings);
    },
    update: (changes: Partial<Settings>) => run(async ({ getSettings, saveSettings }) => {
      const settings = { ...(await getSettings.execute() ?? defaultSettings), ...changes };
      await saveSettings.execute(settings);
      return settings;
    }, true),
  },
  documents: { createClaimPdf, readBackup, shareFile },
};

export type AppServices = typeof appServices;
