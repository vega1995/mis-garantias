/** Código de moneda ISO-4217. */
export type CurrencyCode = string;

export interface Money {
  readonly amountCents: number;
  readonly currency: CurrencyCode;
}

export function createMoney(amountCents: number, currency: CurrencyCode): Money {
  if (!Number.isInteger(amountCents)) {
    throw new RangeError('El monto debe expresarse en centavos enteros.');
  }

  return { amountCents, currency };
}
