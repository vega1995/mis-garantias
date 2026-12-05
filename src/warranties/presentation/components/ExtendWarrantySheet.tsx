import { useState } from 'react';
import { View } from 'react-native';

import { usePurchaseMutation, type PurchaseRowData } from '@/products/presentation/hooks/use-purchases';
import { addMonths } from '@/shared/domain/value-objects/iso-date';
import { Action, Choices, Copy, Field } from '@/shared/presentation/components/guarantee-ui';
import { Sheet } from '@/shared/presentation/components/Sheet';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { useNotice } from '@/shared/presentation/stores/notice.store';
import { formatDate } from '@/shared/presentation/utils/format';

const types = [{ value: 'months', label: 'Meses extra' }, { value: 'policy', label: 'Segunda póliza' }] as const;
const options = [3, 6, 12, 24].map((value) => ({ value, label: `+${value}` }));

export function ExtendWarrantySheet({ row, today, onClose }: { row: PurchaseRowData; today: string; onClose: () => void }) {
  const { palette } = useGuaranteeTheme();
  const [type, setType] = useState<'months' | 'policy'>('months');
  const [months, setMonths] = useState(12);
  const [provider, setProvider] = useState('');
  const extension = usePurchaseMutation('extend');
  const flash = useNotice((state) => state.show);
  return (
    <Sheet title="Extender garantía" onClose={onClose}>
      <Choices choices={types} value={type} onChange={(value) => { setType(value); extension.reset(); }} variant="segment" />
      {type === 'policy' && <Field label="Aseguradora o tienda" value={provider} placeholder="Ej. Garantía Extendida Falabella"
        onChangeText={(value) => { setProvider(value); extension.reset(); }} maxLength={100} />}
      <View style={{ gap: 8 }}>
        <Copy size={13} face="medium" color={palette.text}>Meses adicionales</Copy>
        <Choices choices={options} value={months} onChange={(value) => { setMonths(value); extension.reset(); }} variant="square" />
      </View>
      <Copy size={13} face="mono" color={palette.text}>Nuevo vencimiento: {formatDate(addMonths(row.end ?? row.product.purchaseDate, months))}</Copy>
      {extension.error && <Copy size={13} color={palette.red}>{extension.error instanceof RangeError ? extension.error.message : 'No se pudo extender la garantía.'}</Copy>}
      <Action label="Agregar extensión" disabled={extension.isPending}
        onPress={() => extension.mutate([row.product.id, { months, policy: type === 'policy' ? provider : undefined }, today], {
          onSuccess: () => { onClose(); flash(`Garantía extendida ${months} meses`); },
        })} />
    </Sheet>
  );
}
