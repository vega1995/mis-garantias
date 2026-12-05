import assert from 'node:assert/strict';
import { describe, mock, test } from 'node:test';

import { SaveSettingsUseCase } from '../../../../src/settings/application/use-cases/save-settings.use-case.ts';
import type { Settings } from '../../../../src/settings/domain/entities/settings.ts';

const settings: Settings = {
  currency: 'HNL',
  locale: 'es-HN',
  reminderOffsetsDays: [7, 1],
  notificationsEnabled: true,
  theme: 'system',
  expiringThresholdDays: 30,
};

describe('SaveSettingsUseCase', () => {
  test('guarda las preferencias completas', async () => {
    const save = mock.fn<(input: Settings) => Promise<void>>(async () => undefined);
    const useCase = new SaveSettingsUseCase({ save });

    await useCase.execute(settings);

    assert.deepEqual(save.mock.calls.map(({ arguments: args }) => args), [[settings]]);
  });

  test('propaga el fallo de guardado', async () => {
    const failure = new Error('Fallo de persistencia');
    const useCase = new SaveSettingsUseCase({ save: async () => { throw failure; } });

    await assert.rejects(useCase.execute(settings), (error) => error === failure);
  });
});
