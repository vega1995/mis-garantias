// Caso de uso de aplicación: lista los recordatorios de una garantía.
// Recupera las fechas de aviso registradas para la garantía seleccionada.

import type { Reminder } from '../../domain/entities/reminder.ts';
import type { ReminderRepository } from '../../domain/repositories/reminder.repository.ts';

export class FindRemindersByWarrantyIdUseCase {
  private readonly repository: Pick<ReminderRepository, 'findByWarrantyId'>;

  constructor(repository: Pick<ReminderRepository, 'findByWarrantyId'>) {
    this.repository = repository;
  }

  async execute(warrantyId: Reminder['warrantyId']): Promise<Reminder[]> {
    return this.repository.findByWarrantyId(warrantyId);
  }
}
