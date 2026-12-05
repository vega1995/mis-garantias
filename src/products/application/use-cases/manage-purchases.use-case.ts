import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';
import type { Attachment } from '@/attachments/domain/entities/attachment';
import { lastCoverage } from '../../../warranties/domain/entities/warranty.ts';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date';
import { dateTime } from '../../../shared/domain/value-objects/iso-date.ts';
import { createMoney } from '../../../shared/domain/value-objects/money.ts';
import type { CreateProductUseCase } from './create-product.use-case';
import type { CreateStoreUseCase } from '@/stores/application/use-cases/create-store.use-case';
import type { CreateWarrantyUseCase } from '@/warranties/application/use-cases/create-warranty.use-case';
import type { CreateReminderUseCase } from '@/reminders/application/use-cases/create-reminder.use-case';
import type { CreateAttachmentUseCase } from '@/attachments/application/use-cases/create-attachment.use-case';

export interface PurchaseExtension {
  months: number;
  policy?: string;
}

export type Receipt = Pick<Attachment, 'fileUri' | 'fileName' | 'mimeType' | 'sizeBytes'>;

export interface PurchaseInput {
  name: string;
  store: string;
  date: IsoDate;
  amountCents: number;
  currency: string;
  categoryId: string;
  months: number;
  offsets: readonly number[];
  extensions?: readonly PurchaseExtension[];
  receipt?: Receipt;
}

export interface PurchaseRepositories {
  products: ProductRepository;
  stores: StoreRepository;
  categories: CategoryRepository;
  warranties: WarrantyRepository;
  reminders: ReminderRepository;
  attachments: AttachmentRepository;
}

interface PurchaseCommands {
  product: Pick<CreateProductUseCase, 'execute'>;
  store: Pick<CreateStoreUseCase, 'execute'>;
  warranty: Pick<CreateWarrantyUseCase, 'execute'>;
  reminder: Pick<CreateReminderUseCase, 'execute'>;
  receipt: Pick<CreateAttachmentUseCase, 'execute'>;
}

export class ManagePurchasesUseCase {
  private readonly repositories: PurchaseRepositories;
  private readonly commands: PurchaseCommands;

  constructor(
    repositories: PurchaseRepositories,
    commands: PurchaseCommands,
  ) {
    this.repositories = repositories;
    this.commands = commands;
  }

  async list() {
    const db = this.repositories;
    const [products, stores, categories, warranties, reminders, attachments] = await Promise.all([
      db.products.findAll(), db.stores.findAll(), db.categories.findAll(),
      db.warranties.findAll(), db.reminders.findAll(), db.attachments.findAll(),
    ]);
    return { products, stores, categories, warranties, reminders, attachments };
  }

  async register(input: PurchaseInput, today: IsoDate) {
    const date = dateTime(input.date);
    if (date > dateTime(today) || input.name.trim().length < 2 || !input.store.trim()
      || !Number.isInteger(input.months) || input.months < 0 || input.months > 120
      || input.amountCents <= 0) {
      throw new RangeError('Revisa los datos de la compra.');
    }
    const price = createMoney(input.amountCents, input.currency);
    const storeName = input.store.trim();
    const store = (await this.repositories.stores.findAll()).find(
      (entry) => entry.name.toLocaleLowerCase() === storeName.toLocaleLowerCase(),
    ) ?? await this.commands.store.execute({ name: storeName }, today);
    const product = await this.commands.product.execute({
      name: input.name.trim(), categoryId: input.categoryId, storeId: store.id,
      purchaseDate: input.date, purchasePrice: price,
    }, today);
    let warranty = await this.commands.warranty.execute({
      productId: product.id, type: 'manufacturer', provider: store.name, durationMonths: input.months,
    }, today);
    for (const extension of input.extensions ?? []) {
      warranty = await this.extend(product.id, extension, today);
    }
    for (const offset of new Set(input.offsets)) {
      await this.commands.reminder.execute({ warrantyId: warranty.id, offsetDays: offset }, today);
    }
    if (input.receipt) {
      await this.attach(product.id, input.receipt, today);
    }
    return product;
  }

  async extend(productId: string, extension: PurchaseExtension, today: IsoDate) {
    const warranties = await this.repositories.warranties.findByProductId(productId);
    const previous = lastCoverage(warranties);
    const policy = extension.policy?.trim();
    if (!Number.isInteger(extension.months) || extension.months < 1 || extension.months > 60) {
      throw new RangeError('Indica entre 1 y 60 meses.');
    }
    if (extension.policy !== undefined && !policy) {
      throw new RangeError('Indica la aseguradora o tienda.');
    }
    if (policy && warranties.some((warranty) => warranty.type === 'extended' && !warranty.isArchived)) {
      throw new RangeError('Solo se permite una segunda póliza por compra.');
    }
    const warranty = await this.commands.warranty.execute({
      productId, type: policy ? 'extended' : 'store', provider: policy ?? 'Meses extra',
      startDate: previous?.endDate, durationMonths: extension.months,
    }, today);
    if (previous) {
      const reminders = await this.repositories.reminders.findByWarrantyId(previous.id);
      for (const reminder of reminders.filter((entry) => entry.status === 'scheduled')) {
        await this.commands.reminder.execute({ warrantyId: warranty.id, offsetDays: reminder.offsetDays }, today);
        await this.repositories.reminders.save({ ...reminder, status: 'cancelled' });
      }
    }
    return warranty;
  }

  async setReminder(productId: string, offsetDays: number, enabled: boolean, today: IsoDate) {
    const warranty = lastCoverage(await this.repositories.warranties.findByProductId(productId));
    if (!warranty) throw new RangeError('Agrega una garantía antes de programar un aviso.');
    const reminders = await this.repositories.reminders.findByWarrantyId(warranty.id);
    const scheduled = reminders.filter((entry) => entry.offsetDays === offsetDays && entry.status === 'scheduled');
    if (enabled && !scheduled.length) {
      await this.commands.reminder.execute({ warrantyId: warranty.id, offsetDays }, today);
    }
    if (!enabled) {
      for (const reminder of scheduled) {
        await this.repositories.reminders.save({ ...reminder, status: 'cancelled' });
      }
    }
  }

  async attach(productId: string, receipt: Receipt, today: IsoDate) {
    await this.commands.receipt.execute({ ...receipt, ownerType: 'product', ownerId: productId, kind: 'ticket' }, today);
  }
}
