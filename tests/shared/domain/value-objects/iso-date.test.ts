import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, addMonths, dateTime, includesDate } from '../../../../src/shared/domain/value-objects/iso-date.ts';

test('interpreta las horas sin zona en UTC y respeta los desplazamientos explícitos', () => {
  const expected = Date.UTC(2024, 1, 1, 5, 30);

  assert.equal(dateTime('2024-02-01T05:30:00'), expected);
  assert.equal(dateTime('2024-01-31T23:30:00-06:00'), expected);
});

test('rechaza fechas inexistentes y formatos ajenos a ISO', () => {
  for (const value of ['2023-02-29', '2024-04-31T00:00:00Z', '31/01/2024']) {
    assert.throws(() => dateTime(value), RangeError, value);
  }
});

test('ajusta la suma de meses al fin de mes y permite cruzar de año', () => {
  assert.equal(addMonths('2023-01-31', 1), '2023-02-28');
  assert.equal(addMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(addMonths('2024-12-31', 1), '2025-01-31');
});

test('desplaza días de calendario y conserva la hora con su zona', () => {
  assert.equal(addDays('2024-02-28', 2), '2024-03-01');
  assert.equal(addDays('2024-03-01T05:30:00+02:00', -1), '2024-02-29T05:30:00+02:00');
});

test('rechaza desplazamientos fraccionarios de días y meses', () => {
  assert.throws(() => addDays('2024-01-31', 0.5), RangeError);
  assert.throws(() => addMonths('2024-01-31', 1.5), RangeError);
});

test('incluye todo el día final de un rango sin hora de vencimiento', () => {
  const range = { startDate: '2024-02-01', endDate: '2024-02-29' };

  assert.equal(includesDate(range, '2024-02-29T23:59:59.999Z'), true);
  assert.equal(includesDate(range, '2024-03-01T00:00:00.000Z'), false);
});
