/// <reference types="node" />

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { openClaim } from '../../../src/claims/domain/entities/claim';
import { WarrantyNotActiveError } from '../../../src/claims/domain/errors/warranty-not-active-error';
import { createProduct, suggestWarrantyDuration } from '../../../src/products/domain/entities/product';
import { planProductDeletion } from '../../../src/products/domain/rules/product-deletion';
import {
  createReminder,
  withReminderNotificationId,
} from '../../../src/reminders/domain/entities/reminder';
import { createMoney } from '../../../src/shared/domain/value-objects/money';
import {
  createWarranty,
  isWarrantyActive,
  isWarrantyExpiring,
} from '../../../src/warranties/domain/entities/warranty';

const ids = { generate: () => 'd328dbc0-e52c-42f4-8164-f6d200d60828' };
const startDate = '2024-01-31';
const warrantyInput = {
  productId: 'product-1',
  type: 'manufacturer',
  provider: 'Fabricante',
  startDate,
  durationMonths: 1,
  isArchived: false,
  createdAt: startDate,
  updatedAt: startDate,
} as const;

test('calcula fechas por calendario y conserva la hora y el desplazamiento', () => {
  const warranty = createWarranty(warrantyInput, ids);
  assert.equal(warranty.id, ids.generate());
  assert.equal(warranty.endDate, '2024-02-29');

  const timedWarranty = createWarranty(
    { ...warrantyInput, startDate: '2024-01-31T23:30:00-06:00' },
    ids,
  );
  assert.equal(timedWarranty.endDate, '2024-02-29T23:30:00-06:00');

  const reminder = createReminder(
    { offsetDays: 30, status: 'scheduled', createdAt: startDate },
    timedWarranty,
    ids,
  );
  assert.equal(reminder.warrantyId, timedWarranty.id);
  assert.equal(reminder.fireAt, '2024-01-30T23:30:00-06:00');
  assert.equal(reminder.notificationId, undefined);
  assert.equal(withReminderNotificationId(reminder, 'scheduled-1').notificationId, 'scheduled-1');
});

test('abre reclamos únicamente dentro del período de vigencia', () => {
  const warranty = createWarranty(warrantyInput, ids);
  const claimInput = { issue: 'Falla', openedAt: startDate, updatedAt: startDate };

  assert.throws(() => openClaim({ ...claimInput, openedAt: '2024-01-30' }, warranty, ids), WarrantyNotActiveError);
  assert.equal(openClaim(claimInput, warranty, ids).status, 'open');
  assert.equal(
    openClaim({ ...claimInput, openedAt: '2024-02-29T23:59:59Z' }, warranty, ids).warrantyId,
    warranty.id,
  );
  assert.throws(() => openClaim({ ...claimInput, openedAt: '2024-03-01' }, warranty, ids), WarrantyNotActiveError);

  const timedWarranty = createWarranty(
    { ...warrantyInput, startDate: '2024-01-31T23:30:00-06:00' },
    ids,
  );
  assert.equal(isWarrantyActive(timedWarranty, '2024-03-01T05:30:00Z'), true);
  assert.equal(isWarrantyActive(timedWarranty, '2024-03-01T05:30:01Z'), false);
});

test('aplica el umbral configurado solo a garantías vigentes', () => {
  const warranty = createWarranty(warrantyInput, ids);
  const settings = { expiringThresholdDays: 7 };
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-02-21'), false);
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-02-22'), true);
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-02-29'), true);
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-03-01'), false);
});

test('ofrece la duración de la categoría asociada y conserva los centavos enteros', () => {
  const category = {
    id: 'category-1',
    name: 'Electrónica',
    icon: 'tv',
    color: '#111111',
    defaultWarrantyMonths: 12,
    isSystem: true,
    createdAt: startDate,
  };
  const product = createProduct({
    name: 'Televisor',
    categoryId: category.id,
    purchaseDate: startDate,
    purchasePrice: createMoney(1999, 'USD'),
    createdAt: startDate,
    updatedAt: startDate,
  }, ids);

  assert.equal(suggestWarrantyDuration(product, category), 12);
  assert.equal(suggestWarrantyDuration(product, { ...category, id: 'category-2' }), undefined);
  assert.equal(product.purchasePrice?.amountCents, 1999);
  assert.throws(() => createMoney(19.99, 'USD'), RangeError);
});

test('incluye en la cascada los adjuntos de los tres tipos de propietario', () => {
  const deletion = planProductDeletion('product-1', {
    warranties: [{ id: 'warranty-1', productId: 'product-1' }, { id: 'warranty-2', productId: 'product-2' }],
    reminders: [{ id: 'reminder-1', warrantyId: 'warranty-1' }, { id: 'reminder-2', warrantyId: 'warranty-2' }],
    claims: [{ id: 'claim-1', warrantyId: 'warranty-1' }, { id: 'claim-2', warrantyId: 'warranty-2' }],
    attachments: [
      { id: 'attachment-1', ownerType: 'product', ownerId: 'product-1' },
      { id: 'attachment-2', ownerType: 'warranty', ownerId: 'warranty-1' },
      { id: 'attachment-3', ownerType: 'claim', ownerId: 'claim-1' },
      { id: 'attachment-4', ownerType: 'claim', ownerId: 'claim-2' },
      { id: 'attachment-5', ownerType: 'warranty', ownerId: 'product-1' },
    ],
  });

  assert.deepEqual(deletion, {
    productId: 'product-1',
    warrantyIds: ['warranty-1'],
    reminderIds: ['reminder-1'],
    claimIds: ['claim-1'],
    attachmentIds: ['attachment-1', 'attachment-2', 'attachment-3'],
  });
});
