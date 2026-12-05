import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { GetSettingsUseCase } from '../../../../src/settings/application/use-cases/get-settings.use-case.ts';
import type { Settings } from '../../../../src/settings/domain/entities/settings.ts';

const settings: Settings = {
  currency: 'HNL',
  locale: 'es-HN',
  reminderOffsetsDays: [7, 1],
  notificationsEnabled: true,
  theme: 'system',
  expiringThresholdDays: 30,
};

describe('GetSettingsUseCase', () => {
  test('devuelve las preferencias guardadas', async () => {
    const get = mock.fn(async () => settings);
    const useCase = new GetSettingsUseCase({ get });

    assert.deepEqual(await useCase.execute(), settings);
    assert.equal(get.mock.callCount(), 1);
  });

  test('devuelve undefined si todavía no hay preferencias guardadas', async () => {
    const useCase = new GetSettingsUseCase({ get: async () => undefined });

    assert.equal(await useCase.execute(), undefined);
  });
});
