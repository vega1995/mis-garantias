import { create } from 'zustand';
import type { PurchaseStatus } from '../hooks/use-purchases';

type Filters = { search: string; status: 'all' | PurchaseStatus; category: string; store: string };
const initial: Filters = { search: '', status: 'all', category: '', store: '' };

export const usePurchaseFilters = create<Filters & {
  change: (update: Partial<Filters>) => void;
  reset: () => void;
}>((set) => ({
  ...initial,
  change: (update) => set(update),
  reset: () => set(initial),
}));
