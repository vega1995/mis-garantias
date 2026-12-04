import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createWarranty,
  isWarrantyActive,
  isWarrantyExpiring,
} from '../../../../src/warranties/domain/entities/warranty.ts';

const input = {
  id: 'warranty-1',
  productId: 'product-1',
  type: 'manufacturer',
  provider: 'Fabricante',
  startDate: '2024-01-31',
  durationMonths: 1,
  isArchived: false,
  createdAt: '2024-01-31',
  updatedAt: '2024-01-31',
} as const;

test('ajusta el vencimiento al último día del mes de destino', () => {
  assert.deepEqual(createWarranty(input), { ...input, endDate: '2024-02-29' });
});

test('conserva la hora y el desplazamiento al calcular el vencimiento', () => {
  const warranty = createWarranty({ ...input, startDate: '2024-01-31T23:30:00-06:00' });

  assert.equal(warranty.endDate, '2024-02-29T23:30:00-06:00');
});

test('vence el día de inicio cuando la duración es cero', () => {
  assert.equal(createWarranty({ ...input, durationMonths: 0 }).endDate, input.startDate);
});

test('rechaza una duración negativa', () => {
  assert.throws(() => createWarranty({ ...input, durationMonths: -1 }), RangeError);
});

test('incluye el inicio y el día completo de vencimiento en la vigencia', () => {
  const warranty = createWarranty(input);

  assert.equal(isWarrantyActive(warranty, '2024-01-30'), false);
  assert.equal(isWarrantyActive(warranty, input.startDate), true);
  assert.equal(isWarrantyActive(warranty, '2024-02-29T23:59:59Z'), true);
  assert.equal(isWarrantyActive(warranty, '2024-03-01'), false);
});

test('incluye el instante exacto de vencimiento con desplazamiento horario', () => {
  const warranty = createWarranty({ ...input, startDate: '2024-01-31T23:30:00-06:00' });

  assert.equal(isWarrantyActive(warranty, '2024-03-01T05:30:00Z'), true);
  assert.equal(isWarrantyActive(warranty, '2024-03-01T05:30:01Z'), false);
});

test('aplica el umbral configurado solo a garantías vigentes', () => {
  const warranty = createWarranty(input);
  const settings = { expiringThresholdDays: 7 };

  assert.equal(isWarrantyExpiring(warranty, settings, '2024-02-21'), false);
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-02-22'), true);
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-02-29'), true);
  assert.equal(isWarrantyExpiring(warranty, settings, '2024-03-01'), false);
});
