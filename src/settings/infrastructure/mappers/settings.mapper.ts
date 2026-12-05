import type { Settings } from '../../domain/entities/settings.ts';

export type SettingsRow = {
  id: 1;
  currency: string;
  locale: string;
  reminder_offsets_days: string;
  notifications_enabled: 0 | 1;
  theme: Settings['theme'];
  expiring_threshold_days: number;
  default_warranty_months: number | null;
};

export const SettingsMapper = {
  toDomain(row: SettingsRow): Settings {
    const reminderOffsetsDays: unknown = JSON.parse(row.reminder_offsets_days);
    if (!Array.isArray(reminderOffsetsDays)
      || !reminderOffsetsDays.every((offset) => typeof offset === 'number')) {
      throw new Error('Los días de anticipación de la configuración deben ser una lista de números.');
    }

    return {
      currency: row.currency,
      locale: row.locale,
      reminderOffsetsDays,
      notificationsEnabled: row.notifications_enabled === 1,
      theme: row.theme,
      expiringThresholdDays: row.expiring_threshold_days,
      ...(row.default_warranty_months != null && { defaultWarrantyMonths: row.default_warranty_months }),
    };
  },

  toRow(settings: Settings): SettingsRow {
    if (!settings.reminderOffsetsDays.every(Number.isFinite)) {
      throw new RangeError('Los días de anticipación deben ser números finitos.');
    }

    return {
      id: 1,
      currency: settings.currency,
      locale: settings.locale,
      reminder_offsets_days: JSON.stringify(settings.reminderOffsetsDays),
      notifications_enabled: settings.notificationsEnabled ? 1 : 0,
      theme: settings.theme,
      expiring_threshold_days: settings.expiringThresholdDays,
      default_warranty_months: settings.defaultWarrantyMonths ?? null,
    };
  },
};
