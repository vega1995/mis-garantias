import type { Settings } from '@/settings/domain/entities/settings';

export const defaultSettings = {
  currency: 'CLP',
  locale: 'es-CL',
  reminderOffsetsDays: [30, 7],
  notificationsEnabled: true,
  theme: 'light',
  expiringThresholdDays: 30,
  defaultWarrantyMonths: 12,
} satisfies Settings;
