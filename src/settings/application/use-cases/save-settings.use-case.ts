// Caso de uso de aplicación: guarda las preferencias de la aplicación.
// Persiste la configuración completa como un único registro.

import type { Settings } from '../../domain/entities/settings.ts';
import type { SettingsRepository } from '../../domain/repositories/settings.repository.ts';

export class SaveSettingsUseCase {
  private readonly repository: Pick<SettingsRepository, 'save'>;

  constructor(repository: Pick<SettingsRepository, 'save'>) {
    this.repository = repository;
  }

  async execute(settings: Settings): Promise<void> {
    await this.repository.save(settings);
  }
}
