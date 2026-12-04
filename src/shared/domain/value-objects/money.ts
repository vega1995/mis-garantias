/** Código de moneda ISO-4217. */
export type CurrencyCode = string;

export interface Money {
  readonly amountCents: number;
  readonly currency: CurrencyCode;
}

export function createMoney(amountCents: number, currency: CurrencyCode): Money {
  if (!Number.isSafeInteger(amountCents)) {
    throw new RangeError('El monto debe expresarse en centavos enteros dentro del rango seguro.');
  }

  return { amountCents, currency };
}
