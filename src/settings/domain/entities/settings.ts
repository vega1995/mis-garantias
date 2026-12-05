import type { CurrencyCode } from '../../../shared/domain/value-objects/money.ts';

export type Theme = 'system' | 'light' | 'dark';

export interface Settings {
  readonly currency: CurrencyCode;
  readonly locale: string;
  readonly reminderOffsetsDays: readonly number[];
  readonly notificationsEnabled: boolean;
  readonly theme: Theme;
  readonly expiringThresholdDays: number;
  readonly defaultWarrantyMonths?: number;
}
