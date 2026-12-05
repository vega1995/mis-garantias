import { router } from 'expo-router';
import { View } from 'react-native';

import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { Action, Card, Copy, Eyebrow, Page, QueryFeedback, Title, ui } from '@/shared/presentation/components/guarantee-ui';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { daysBetween, formatDate, formatMoney } from '@/shared/presentation/utils/format';
import { PurchaseRow } from '../components/PurchaseRow';
import { usePurchases } from '../hooks/use-purchases';
import { usePurchaseFilters } from '../stores/purchase-filters.store';

const legend = [
  { key: 'active', label: 'vigentes', color: '#7FBF9B' },
  { key: 'expiring', label: 'por vencer', color: '#E7A93F' },
  { key: 'expired', label: 'vencidas', color: '#D9735E' },
] as const;

export function SummaryPage() {
  const { palette } = useGuaranteeTheme();
  const purchases = usePurchases();
  const { rows, today } = purchases;
  const currency = useSettings().data?.currency ?? 'CLP';
  const filter = usePurchaseFilters((state) => state.change);
  const upcoming = rows.filter((row) => row.remaining >= 0);
  const counts = { active: 0, expiring: 0, expired: 0, none: 0 };
  let monthCount = 0;
  let reminderCount = 0;
  const protectedByCurrency = new Map<string, number>();
  for (const row of rows) {
    counts[row.status]++;
    if (row.remaining >= 0) {
      const price = row.product.purchasePrice;
      if (price) protectedByCurrency.set(price.currency, (protectedByCurrency.get(price.currency) ?? 0) + price.amountCents);
      if (row.end?.startsWith(today.slice(0, 7))) monthCount++;
    }
    reminderCount += row.reminders.filter((reminder) => {
      const days = daysBetween(today, reminder.fireAt);
      return days >= 0 && days <= 30;
    }).length;
  }
  const mainCurrency = protectedByCurrency.has(currency) || protectedByCurrency.size === 0 ? currency : protectedByCurrency.keys().next().value ?? currency;
  return (
    <Page gap={18} tabs>
      <View style={{ gap: 2 }}><Eyebrow size={12}>{formatDate(today)}</Eyebrow><Title>Tus garantías</Title></View>
      {!purchases.data ? <QueryFeedback error={purchases.isError} retry={() => void purchases.refetch()} /> : (
        <>
          <View style={{ backgroundColor: palette.primary, borderRadius: 22, padding: 20, gap: 14 }}>
            <Copy face="monoMedium" size={12} color={palette.shade} style={{ letterSpacing: 0.72 }}>DINERO PROTEGIDO</Copy>
            <Copy face="monoMedium" size={40} color={palette.onPrimary} adjustsFontSizeToFit numberOfLines={1}
              style={{ letterSpacing: -1.2, lineHeight: 43 }}>
              {formatMoney(protectedByCurrency.get(mainCurrency) ?? 0, mainCurrency)}
            </Copy>
            {[...protectedByCurrency].filter(([code]) => code !== mainCurrency).map(([code, amount]) =>
              <Copy key={code} size={15} face="mono" color={palette.onPrimary}>{formatMoney(amount, code)}</Copy>)}
            <Copy size={14} color={palette.onPrimaryMuted}>en {upcoming.length} garantías activas de {rows.length} compras</Copy>
            <View style={{ flexDirection: 'row', height: 8, borderRadius: 8, overflow: 'hidden', gap: 2 }}>
              {legend.filter(({ key }) => counts[key] > 0).map(({ key, color }) =>
                <View key={key} style={{ flex: counts[key], backgroundColor: color }} />)}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
              {legend.map(({ key, label, color }) =>
                <Copy key={key} face="mono" size={12} color={key === 'active' ? palette.onPrimaryMuted : color}>● {counts[key]} {label}</Copy>)}
            </View>
          </View>
          <View style={[ui.row, { alignItems: 'stretch', gap: 10 }]}>
            {[{ value: monthCount, label: 'vencen este mes', color: palette.amber },
              { value: reminderCount, label: 'avisos en los próximos 30 días', color: palette.ink }].map((stat) => (
              <Card key={stat.label} style={{ flex: 1, padding: 16, gap: 6 }}>
                <Copy size={32} face="monoMedium" color={stat.color} style={{ lineHeight: 34 }}>{stat.value}</Copy>
                <Copy size={13} color={palette.text}>{stat.label}</Copy>
              </Card>
            ))}
          </View>
          <View style={ui.between}>
            <Copy accessibilityRole="header" size={19} face="subheading">Próximos vencimientos</Copy>
            <Action kind="link" label="Ver todas" onPress={() => { filter({ status: 'all' }); router.navigate('/compras'); }} />
          </View>
          <Card style={{ overflow: 'hidden' }}>
            {upcoming.slice(0, 5).map((row, index) => <PurchaseRow key={row.product.id} row={row} joined last={index === Math.min(5, upcoming.length) - 1} />)}
            {!upcoming.length && <Copy color={palette.muted} style={{ padding: 16 }}>No hay próximos vencimientos.</Copy>}
          </Card>
        </>
      )}
    </Page>
  );
}
