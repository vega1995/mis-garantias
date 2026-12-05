import { ScrollView, TextInput, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Action, Choices, Copy, Eyebrow, Page, QueryFeedback, Title, ui } from '@/shared/presentation/components/guarantee-ui';
import { faces, useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { PurchaseRow } from '../components/PurchaseRow';
import { usePurchases } from '../hooks/use-purchases';
import { usePurchaseFilters } from '../stores/purchase-filters.store';

const statuses = [
  { value: 'all', label: 'Todas' }, { value: 'active', label: 'Vigente' },
  { value: 'expiring', label: 'Por vencer' }, { value: 'expired', label: 'Vencida' },
] as const;

export function PurchasesPage() {
  const { palette } = useGuaranteeTheme();
  const query = usePurchases();
  const { search, status, category, store, change, reset } = usePurchaseFilters();
  const categories = query.data?.categories.map(({ id, name }) => ({ value: id, label: name })) ?? [];
  const storeNames = [...new Set(query.rows.map((row) => row.store))].sort((a, b) => a.localeCompare(b));
  const text = search.trim().toLocaleLowerCase();
  const rows = query.rows.filter((row) =>
    (!text || `${row.product.name} ${row.store}`.toLocaleLowerCase().includes(text)) &&
    (status === 'all' || status === row.status) && (!category || category === row.category?.id) &&
    (!store || store === row.store));
  return (
    <Page gap={14} tabs>
      <Title>Compras</Title>
      <View style={[ui.row, { height: 46, borderRadius: 14, backgroundColor: palette.card,
        borderWidth: 1, borderColor: palette.border, paddingHorizontal: 12 }]}>
        <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
          <Circle cx={7} cy={7} r={5.2} stroke={palette.muted} strokeWidth={1.6} />
          <Path d="m11 11 3.5 3.5" stroke={palette.muted} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
        <TextInput accessibilityLabel="Buscar producto o tienda" placeholder="Buscar producto o tienda" placeholderTextColor={palette.muted}
          value={search} onChangeText={(value) => change({ search: value })}
          style={[ui.flex, { color: palette.ink, fontFamily: faces.body, fontSize: 15, height: '100%' }]} />
      </View>
      <Choices choices={statuses} value={status} onChange={(value) => change({ status: value })} variant="segment" />
      {[{ label: 'Categoría', value: category, choices: categories, set: (value: string) => change({ category: value }) },
        { label: 'Tienda', value: store, choices: storeNames.map((name) => ({ value: name, label: name })),
          set: (value: string) => change({ store: value }) }].map((group) => (
        <View key={group.label} style={{ gap: 8 }}>
          <Eyebrow>{group.label}</Eyebrow>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 2 }}>
            <Choices choices={[{ value: '', label: 'Todas' }, ...group.choices]} value={group.value} onChange={group.set} />
          </ScrollView>
        </View>
      ))}
      {query.data ? (
        <>
          <View style={ui.between}>
            <Copy size={13} color={palette.muted}>{rows.length} {rows.length === 1 ? 'compra' : 'compras'}</Copy>
            {!!(search || status !== 'all' || category || store) &&
              <Action kind="link" label="Limpiar filtros" onPress={reset} style={{ minHeight: 24 }} />}
          </View>
          <View style={{ gap: 8 }}>
            {rows.map((row) => <PurchaseRow key={row.product.id} row={row} />)}
            {!rows.length && <Copy size={14} color={palette.muted} style={{
              borderWidth: 1, borderStyle: 'dashed', borderColor: palette.input, borderRadius: 16,
              paddingVertical: 36, paddingHorizontal: 20, textAlign: 'center',
            }}>Ninguna compra coincide con estos filtros.</Copy>}
          </View>
        </>
      ) : <QueryFeedback error={query.isError} retry={() => void query.refetch()} />}
    </Page>
  );
}
