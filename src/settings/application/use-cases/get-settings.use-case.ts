// Caso de uso de aplicación: consulta la configuración guardada.
// Permite detectar si todavía no se han guardado preferencias.

import type { Settings } from '../../domain/entities/settings.ts';
import type { SettingsRepository } from '../../domain/repositories/settings.repository.ts';

export class GetSettingsUseCase {
  private readonly repository: Pick<SettingsRepository, 'get'>;

  constructor(repository: Pick<SettingsRepository, 'get'>) {
    this.repository = repository;
  }

  async execute(): Promise<Settings | undefined> {
    return this.repository.get();
  }
}
