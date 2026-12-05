// Caso de uso de aplicación: registra una tienda.
// Añade una opción al catálogo de tiendas de compra.

import type { IdGenerator } from '../../../shared/domain/id-generator.ts';
import type { IsoDate } from '../../../shared/domain/value-objects/iso-date.ts';
import { createStore, type Store } from '../../domain/entities/store.ts';
import type { StoreRepository } from '../../domain/repositories/store.repository.ts';

export type CreateStoreInput = Omit<Store, 'id' | 'createdAt'>;

export class CreateStoreUseCase {
  private readonly repository: Pick<StoreRepository, 'save'>;
  private readonly idGenerator: IdGenerator;

  constructor(
    repository: Pick<StoreRepository, 'save'>,
    idGenerator: IdGenerator,
  ) {
    this.repository = repository;
    this.idGenerator = idGenerator;
  }

  async execute(input: CreateStoreInput, at: IsoDate): Promise<Store> {
    const store = createStore({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: at,
    });

    await this.repository.save(store);
    return store;
  }
}
