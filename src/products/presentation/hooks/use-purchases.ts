import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import type { AppServices } from '@/app.composition';
import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { useAppServices } from '@/shared/presentation/providers/app-provider';
import { daysBetween, formatMoney, todayDate } from '@/shared/presentation/utils/format';
import { lastCoverage } from '@/warranties/domain/entities/warranty';

const key = ['purchases'] as const;
type Records = Awaited<ReturnType<AppServices['purchases']['list']>>;
type Commands = Omit<AppServices['purchases'], 'list' | 'backup'>;

function groupBy<T>(entries: T[], key: (entry: T) => string) {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    const id = key(entry);
    const group = groups.get(id);
    if (group) group.push(entry);
    else groups.set(id, [entry]);
  }
  return groups;
}

function toRows(data: Records, today: string, threshold: number) {
  const categories = new Map(data.categories.map((row) => [row.id, row]));
  const stores = new Map(data.stores.map((row) => [row.id, row]));
  const warranties = groupBy(data.warranties.filter((item) => !item.isArchived), (item) => item.productId);
  const reminders = groupBy(data.reminders.filter((item) => item.status === 'scheduled'), (item) => item.warrantyId);
  const receipts = groupBy(data.attachments.filter((item) => item.ownerType === 'product' && item.kind === 'ticket'), (item) => item.ownerId);
  return data.products.map((product) => {
    const category = categories.get(product.categoryId);
    const store = product.storeId ? stores.get(product.storeId)?.name : undefined;
    const segments = (warranties.get(product.id) ?? []).sort((a, b) => a.startDate.localeCompare(b.startDate));
    const coverage = lastCoverage(segments);
    const end = coverage?.endDate;
    const remaining = end ? daysBetween(today, end) : Number.NEGATIVE_INFINITY;
    const status = !end ? 'none' : remaining < 0 ? 'expired' : remaining <= threshold ? 'expiring' : 'active';
    const price = product.purchasePrice;
    return {
      product, category, store: store ?? 'Sin tienda', end, remaining, status, segments,
      price: price ? formatMoney(price.amountCents, price.currency) : 'Sin precio',
      reminders: coverage ? reminders.get(coverage.id) ?? [] : [],
      receipt: receipts.get(product.id)?.at(-1),
    } as const;
  }).sort((a, b) => b.remaining >= 0 && a.remaining < 0 ? 1 : a.remaining >= 0 && b.remaining < 0 ? -1
    : a.remaining === b.remaining ? a.product.name.localeCompare(b.product.name) : a.remaining - b.remaining);
}

export type PurchaseRowData = ReturnType<typeof toRows>[number];
export type PurchaseStatus = PurchaseRowData['status'];

export function usePurchases() {
  const { purchases } = useAppServices();
  const { data: settings } = useSettings();
  const query = useQuery({ queryKey: key, queryFn: purchases.list });
  const today = todayDate();
  const threshold = settings?.expiringThresholdDays ?? 30;
  const rows = useMemo(() => query.data ? toRows(query.data, today, threshold) : [], [query.data, today, threshold]);
  return { ...query, rows, today };
}

export function usePurchaseMutation<K extends keyof Commands>(keyName: K) {
  const { purchases } = useAppServices();
  const client = useQueryClient();
  const execute = purchases[keyName] as (...args: Parameters<Commands[K]>) => ReturnType<Commands[K]>;
  return useMutation({
    mutationFn: async (args: Parameters<Commands[K]>) => await execute(...args),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
}
