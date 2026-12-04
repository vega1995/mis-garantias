// Define la lectura y el guardado de la configuración de la aplicación.
// Permite distinguir la primera ejecución de una configuración guardada.

import type { Settings } from '../entities/settings.ts';

export interface SettingsRepository {
  get(): Promise<Settings | undefined>;
  save(settings: Settings): Promise<void>;
}
