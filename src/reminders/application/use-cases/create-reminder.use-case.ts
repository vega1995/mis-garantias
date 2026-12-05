// Caso de uso de aplicación: registra un recordatorio asociado a una garantía.
// Calcula la fecha de aviso a partir del vencimiento y los días de anticipación.

import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import type { WarrantyRepository } from '../../../warranties/domain/repositories/warranty.repository.ts';
import { createReminder, type Reminder } from '../../domain/entities/reminder.ts';
import type { ReminderRepository } from '../../domain/repositories/reminder.repository.ts';

export type CreateReminderInput = Pick<Reminder, 'warrantyId' | 'offsetDays'>;

export class CreateReminderUseCase {
  private readonly repository: Pick<ReminderRepository, 'save'>;
  private readonly warranties: Pick<WarrantyRepository, 'findById'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<ReminderRepository, 'save'>,
    warranties: Pick<WarrantyRepository, 'findById'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.warranties = warranties;
    this.idGenerator = idGenerator;
  }

  async execute(input: CreateReminderInput, at: IsoDate): Promise<Reminder> {
    const warranty = await this.warranties.findById(input.warrantyId);
    if (!warranty) {
      throw new RangeError('La garantía del recordatorio no existe.');
    }

    const reminder = createReminder({
      id: this.idGenerator.generate(),
      offsetDays: input.offsetDays,
      createdAt: at,
      status: 'scheduled',
    }, warranty);

    await this.repository.save(reminder);
    return reminder;
  }
}
