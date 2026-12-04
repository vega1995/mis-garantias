import assert from 'node:assert/strict';
import { test } from 'node:test';

import { planProductDeletion } from '../../../../src/products/domain/rules/product-deletion.ts';

test('selecciona las dependencias del producto y los adjuntos de los tres tipos de propietario', () => {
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

test('devuelve listas vacías para un producto sin dependencias', () => {
  const deletion = planProductDeletion('product-1', {
    warranties: [],
    reminders: [],
    claims: [],
    attachments: [],
  });

  assert.deepEqual(deletion, {
    productId: 'product-1',
    warrantyIds: [],
    reminderIds: [],
    claimIds: [],
    attachmentIds: [],
  });
});
