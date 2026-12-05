import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Copy, ui } from '@/shared/presentation/components/guarantee-ui';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { formatDate } from '@/shared/presentation/utils/format';
import { WarrantyBadge } from '@/warranties/presentation/components/WarrantyBadge';
import type { PurchaseRowData } from '../hooks/use-purchases';

export function PurchaseRow({ row, joined, last }: { row: PurchaseRowData; joined?: boolean; last?: boolean }) {
  const { palette } = useGuaranteeTheme();
  const { end, remaining: days } = row;
  const due = !end ? '' : days < 0 ? `hace ${-days} d` : days === 0 ? 'hoy'
    : days <= 60 ? `en ${days} d` : `en ${Math.round(days / 30)} m`;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={row.product.name}
      onPress={() => router.push({ pathname: '/compra/[id]', params: { id: row.product.id } })}
      style={({ pressed }) => [ui.row, { gap: 12, paddingHorizontal: 14, paddingVertical: 13,
        backgroundColor: pressed ? palette.chip : palette.card },
        joined ? { borderBottomWidth: last ? 0 : 1, borderBottomColor: palette.line }
          : { borderWidth: 1, borderColor: palette.border, borderRadius: 16 }]}>
      <View style={[ui.center, { width: 42, height: 42, borderRadius: 12, backgroundColor: palette.chip }]}>
        <Copy face="monoMedium" size={11} color={palette.text}>
          {row.category?.icon.match(/^[A-Z]{3}$/) ? row.category.icon : row.category?.name.slice(0, 3).toUpperCase() ?? 'OTR'}
        </Copy>
      </View>
      <View style={[ui.flex, { gap: 2 }]}>
        <Copy face="medium" numberOfLines={1}>{row.product.name}</Copy>
        <Copy size={12.5} color={palette.muted} numberOfLines={1}>
          {row.store} · {joined && end ? `vence ${formatDate(end)}` : row.price}
        </Copy>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <WarrantyBadge status={row.status} />
        {!!due && <Copy face="mono" size={12} color={palette.text}>{due}</Copy>}
      </View>
    </Pressable>
  );
}
