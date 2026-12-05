import type { PurchaseInput, Receipt } from '@/products/application/use-cases/manage-purchases.use-case';

export const exampleCategories = [
  { id: 'technology', name: 'Tecnología', icon: 'TEC' },
  { id: 'appliances', name: 'Electrodomésticos', icon: 'ELE' },
  { id: 'home', name: 'Hogar', icon: 'HOG' },
  { id: 'tools', name: 'Herramientas', icon: 'HER' },
  { id: 'sports', name: 'Deportes', icon: 'DEP' },
  { id: 'other', name: 'Otros', icon: 'OTR' },
] as const;

export const exampleReceipt: Receipt = {
  fileUri: 'sample:receipt', fileName: 'Recibo.jpg', mimeType: 'image/jpeg', sizeBytes: 0,
};

export const examplePurchases = [
  { name: 'Refrigerador Samsung No Frost', store: 'Falabella', date: '2024-11-28', amountCents: 64999000, categoryId: 'appliances', months: 12, extensions: [{ months: 12, policy: 'Falabella Extendida' }], receipt: exampleReceipt },
  { name: 'MacBook Air M3', store: 'Apple Store', date: '2025-12-10', amountCents: 129999000, categoryId: 'technology', months: 12, receipt: exampleReceipt },
  { name: 'iPhone 16', store: 'Entel', date: '2026-01-15', amountCents: 99999000, categoryId: 'technology', months: 12, receipt: exampleReceipt },
  { name: 'Lavadora LG 9 kg', store: 'Ripley', date: '2025-03-15', amountCents: 45999000, categoryId: 'appliances', months: 24 },
  { name: 'Taladro Bosch GSB 13', store: 'Sodimac', date: '2026-09-01', amountCents: 8999000, categoryId: 'tools', months: 24, receipt: exampleReceipt },
  { name: 'Bicicleta Trek Marlin 5', store: 'Trek Store', date: '2026-04-10', amountCents: 54999000, categoryId: 'sports', months: 12, extensions: [{ months: 12 }], receipt: exampleReceipt },
  { name: 'Audífonos Sony WH-1000XM5', store: 'Paris', date: '2025-06-03', amountCents: 32999000, categoryId: 'technology', months: 12, receipt: exampleReceipt },
  { name: 'Sofá modular 3 cuerpos', store: 'Homy', date: '2026-02-20', amountCents: 78999000, categoryId: 'home', months: 6 },
].map((input): PurchaseInput => ({ ...input, currency: 'CLP', offsets: [30, 7] }));
