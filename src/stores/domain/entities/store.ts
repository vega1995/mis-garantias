import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';

export interface Store {
  readonly id: string;
  readonly name: string;
  readonly website?: string;
  readonly phone?: string;
  readonly email?: string;
  readonly address?: string;
  readonly createdAt: IsoDate;
}

export function createStore(input: Store): Store {
  return { ...input };
}
