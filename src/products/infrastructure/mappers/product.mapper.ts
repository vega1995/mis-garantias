import { createMoney } from '../../../shared/domain/value-objects/money.ts';
import { createProduct, type Product } from '../../domain/entities/product.ts';

export type ProductRow = {
  id: string;
  name: string;
  brand: string | null;
  model: string | null;
  serial_number: string | null;
  category_id: string;
  store_id: string | null;
  purchase_date: string;
  purchase_amount_cents: number | null;
  purchase_currency: string | null;
  image_uri: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export const ProductMapper = {
  toDomain(row: ProductRow): Product {
    return createProduct({
      id: row.id,
      name: row.name,
      brand: row.brand ?? undefined,
      model: row.model ?? undefined,
      serialNumber: row.serial_number ?? undefined,
      categoryId: row.category_id,
      storeId: row.store_id ?? undefined,
      purchaseDate: row.purchase_date,
      purchasePrice: row.purchase_amount_cents === null || row.purchase_currency === null
        ? undefined
        : createMoney(row.purchase_amount_cents, row.purchase_currency),
      imageUri: row.image_uri ?? undefined,
      notes: row.notes ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  },

  toRow(product: Product): ProductRow {
    return {
      id: product.id,
      name: product.name,
      brand: product.brand ?? null,
      model: product.model ?? null,
      serial_number: product.serialNumber ?? null,
      category_id: product.categoryId,
      store_id: product.storeId ?? null,
      purchase_date: product.purchaseDate,
      purchase_amount_cents: product.purchasePrice?.amountCents ?? null,
      purchase_currency: product.purchasePrice?.currency ?? null,
      image_uri: product.imageUri ?? null,
      notes: product.notes ?? null,
      created_at: product.createdAt,
      updated_at: product.updatedAt,
    };
  },
};
