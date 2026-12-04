import type { Settings } from '../../../../src/settings/domain/entities/settings.ts';

export const validSettings = {
  currency: 'HNL',
  locale: 'es-HN',
  reminderOffsetsDays: [30, 7],
  notificationsEnabled: true,
  theme: 'system',
  expiringThresholdDays: 7,
} as const satisfies Settings;

export const invalidThemeSettings = {
  ...validSettings,
  // @ts-expect-error La configuración rechaza temas desconocidos.
  theme: 'custom',
} satisfies Settings;
