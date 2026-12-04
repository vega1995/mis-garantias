import assert from 'node:assert/strict';
import { test } from 'node:test';

import { openClaim } from '../../../../src/claims/domain/entities/claim.ts';
import { WarrantyNotActiveError } from '../../../../src/claims/domain/errors/warranty-not-active-error.ts';

const warranty = { id: 'warranty-1', startDate: '2024-01-31', endDate: '2024-02-29' };
const input = {
  id: 'claim-1',
  issue: 'El equipo no enciende',
  ticketNumber: 'T-100',
  openedAt: warranty.startDate,
  updatedAt: warranty.startDate,
};

test('abre el reclamo el día de inicio y lo vincula con la garantía', () => {
  assert.deepEqual(openClaim(input, warranty), { ...input, warrantyId: warranty.id, status: 'open' });
});

test('permite abrir el reclamo al final del día de vencimiento', () => {
  const claim = openClaim({ ...input, openedAt: '2024-02-29T23:59:59Z' }, warranty);

  assert.equal(claim.status, 'open');
});

test('rechaza la apertura antes del inicio o después del vencimiento', () => {
  for (const openedAt of ['2024-01-30', '2024-03-01']) {
    assert.throws(() => openClaim({ ...input, openedAt }, warranty), WarrantyNotActiveError, openedAt);
  }
});
