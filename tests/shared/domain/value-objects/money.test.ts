import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createMoney } from '../../../../src/shared/domain/value-objects/money.ts';

test('conserva la moneda y el monto en centavos enteros dentro del rango seguro', () => {
  for (const amountCents of [1999, 0, Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]) {
    assert.deepEqual(createMoney(amountCents, 'USD'), { amountCents, currency: 'USD' });
  }
});

test('rechaza montos fraccionarios, no finitos o fuera del rango seguro', () => {
  for (const amountCents of [19.99, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1, Number.MIN_SAFE_INTEGER - 1]) {
    assert.throws(() => createMoney(amountCents, 'USD'), RangeError, String(amountCents));
  }
});
