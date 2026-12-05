import { View } from 'react-native';
import type { PurchaseRowData } from '@/products/presentation/hooks/use-purchases';
import { usePurchaseMutation } from '@/products/presentation/hooks/use-purchases';
import { addDays } from '@/shared/domain/value-objects/iso-date';
import { Card, Eyebrow, ToggleRow } from '@/shared/presentation/components/guarantee-ui';
import { useNotice } from '@/shared/presentation/stores/notice.store';
import { formatDate } from '@/shared/presentation/utils/format';

export function PurchaseReminders({ row, today }: { row: PurchaseRowData; today: string }) {
  const update = usePurchaseMutation('setReminder');
  const flash = useNotice((state) => state.show);
  if (!row.end) return null;
  const end = row.end;
  return (
    <View style={{ gap: 10 }}>
      <Eyebrow>Avisos antes del vencimiento</Eyebrow>
      <Card style={{ overflow: 'hidden' }}>
        {[30, 7].map((days) => {
          const active = row.reminders.some((reminder) => reminder.offsetDays === days);
          const date = addDays(end, -days);
          return <ToggleRow key={days} label={`Avisar ${days} días antes`} mono value={active}
            detail={`${formatDate(date)}${date.slice(0, 10) < today ? ' · ya pasó' : ''}`}
            onChange={() => {
              if (!update.isPending) update.mutate([row.product.id, days, !active, today], {
                onError: () => flash('No se pudo actualizar el aviso.'),
              });
            }} />;
        })}
      </Card>
    </View>
  );
}
