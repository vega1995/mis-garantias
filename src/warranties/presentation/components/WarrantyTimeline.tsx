import { View } from 'react-native';

import type { PurchaseRowData } from '@/products/presentation/hooks/use-purchases';
import { Action, Card, Copy, ui } from '@/shared/presentation/components/guarantee-ui';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { daysBetween, formatDate } from '@/shared/presentation/utils/format';
import { WarrantyBadge } from './WarrantyBadge';

const colors = { manufacturer: '#1B1A17', store: '#7FBF9B', extended: '#E7A93F' };

export function WarrantyTimeline({ row, today, extend }: { row: PurchaseRowData; today: string; extend: () => void }) {
  const { palette, dark } = useGuaranteeTheme();
  const start = row.product.purchaseDate;
  const progress = row.end ? Math.max(2, Math.min(96, daysBetween(start, today) / Math.max(1, daysBetween(start, row.end)) * 100)) : 0;
  const due = row.remaining < 0 ? `Venció hace ${-row.remaining} días` :
    row.remaining === 0 ? 'Vence hoy' : `Faltan ${row.remaining} días de cobertura`;
  return (
    <Card radius={20} style={{ padding: 18, gap: 14 }}>
      <View style={[ui.between, { alignItems: 'flex-start' }]}>
        <View style={{ gap: 4 }}>
          <Copy size={13} color={palette.muted}>{row.end ? 'Vence el' : 'Cobertura'}</Copy>
          <Copy size={22} face="subheading">{row.end ? formatDate(row.end) : 'Sin garantía registrada'}</Copy>
        </View>
        {row.end && <WarrantyBadge status={row.status} large />}
      </View>
      {row.end && (
        <>
          <View style={{ paddingTop: 14 }}>
            <View style={{ flexDirection: 'row', gap: 3, height: 12 }}>
              {row.segments.map((segment) => (
                <View key={segment.id} style={{ flex: Math.max(1, segment.durationMonths), borderRadius: 4,
                  backgroundColor: dark && segment.type === 'manufacturer' ? palette.ink : colors[segment.type] }} />
              ))}
            </View>
            <View style={{ position: 'absolute', left: `${progress}%`, top: 0, alignItems: 'center', transform: [{ translateX: -9 }] }}>
              <Copy face="monoMedium" size={10} style={{ lineHeight: 13 }}>HOY</Copy>
              <View style={{ height: 17, width: 2, backgroundColor: palette.ink }} />
            </View>
          </View>
          <Copy size={13} face="mono" color={palette.text}>{due}</Copy>
          <View style={{ borderTopWidth: 1, borderTopColor: palette.border }}>
            {row.segments.map((segment) => (
              <View key={segment.id} style={[ui.row, { paddingVertical: 11, gap: 10, borderBottomWidth: 1, borderBottomColor: palette.line }]}>
                <View style={{ width: 10, height: 10, borderRadius: 3,
                  backgroundColor: dark && segment.type === 'manufacturer' ? palette.ink : colors[segment.type] }} />
                <View style={[ui.flex, { gap: 1 }]}>
                  <Copy size={14} face="medium">{segment.type === 'manufacturer' ? 'Garantía de fábrica' :
                    segment.type === 'extended' ? `Póliza · ${segment.provider}` : 'Meses extra'}</Copy>
                  <Copy size={12} face="mono" color={palette.muted}>{formatDate(segment.startDate)} → {formatDate(segment.endDate)}</Copy>
                </View>
                <Copy size={13} face="monoMedium">+{segment.durationMonths} m</Copy>
              </View>
            ))}
          </View>
        </>
      )}
      <Action kind="dashed" label="+ Extender garantía" onPress={extend} />
    </Card>
  );
}
