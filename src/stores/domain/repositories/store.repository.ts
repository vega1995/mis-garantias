// Define las operaciones de persistencia de tiendas.
// Permite consultar el catálogo de tiendas de compra.

import type { Store } from '../entities/store.ts';

export interface StoreRepository {
  findById(id: Store['id']): Promise<Store | undefined>;
  findAll(): Promise<Store[]>;
  save(store: Store): Promise<void>;
  deleteById(id: Store['id']): Promise<void>;
}
