import { createStore, type Store } from '../../domain/entities/store.ts';

export type StoreRow = {
  id: string;
  name: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

export const StoreMapper = {
  toDomain(row: StoreRow): Store {
    return createStore({
      id: row.id,
      name: row.name,
      website: row.website ?? undefined,
      phone: row.phone ?? undefined,
      email: row.email ?? undefined,
      address: row.address ?? undefined,
      createdAt: row.created_at,
    });
  },

  toRow(store: Store): StoreRow {
    return {
      id: store.id,
      name: store.name,
      website: store.website ?? null,
      phone: store.phone ?? null,
      email: store.email ?? null,
      address: store.address ?? null,
      created_at: store.createdAt,
    };
  },
};
