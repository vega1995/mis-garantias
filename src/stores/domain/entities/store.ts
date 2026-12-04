import type { IdGenerator } from '../../../shared/domain/id-generator';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date';

export interface Store {
  readonly id: string;
  readonly name: string;
  readonly website?: string;
  readonly phone?: string;
  readonly email?: string;
  readonly address?: string;
  readonly createdAt: IsoDate;
}

export function createStore(input: Omit<Store, 'id'>, ids: IdGenerator): Store {
  return { ...input, id: ids.generate() };
}
