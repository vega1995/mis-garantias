import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ReceiptPaper } from '@/attachments/presentation/components/ReceiptPaper';
import { pickReceipt } from '@/attachments/presentation/hooks/use-receipt-picker';
import { ClaimDocumentSheet } from '@/claims/presentation/components/ClaimDocumentSheet';
import { PurchaseReminders } from '@/reminders/presentation/components/PurchaseReminders';
import { Action, Card, Copy, Eyebrow, Page, QueryFeedback, Title, ui } from '@/shared/presentation/components/guarantee-ui';
import { Sheet } from '@/shared/presentation/components/Sheet';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { useNotice } from '@/shared/presentation/stores/notice.store';
import { formatDate } from '@/shared/presentation/utils/format';
import { ExtendWarrantySheet } from '@/warranties/presentation/components/ExtendWarrantySheet';
import { WarrantyTimeline } from '@/warranties/presentation/components/WarrantyTimeline';
import { usePurchaseMutation, usePurchases } from '../hooks/use-purchases';

export function PurchaseDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { palette } = useGuaranteeTheme();
  const query = usePurchases();
  const remove = usePurchaseMutation('remove');
  const attach = usePurchaseMutation('attach');
  const flash = useNotice((state) => state.show);
  const [sheet, setSheet] = useState<'extend' | 'claim' | 'delete'>();
  const row = query.rows.find((entry) => entry.product.id === id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/compras');

  async function attachPhoto() {
    try {
      const receipt = await pickReceipt();
      if (!receipt || !row) return;
      await attach.mutateAsync([row.product.id, receipt, query.today]);
      flash('Recibo adjuntado');
    } catch {
      flash('No se pudo adjuntar el recibo.');
    }
  }
  return (
    <Page top={0}>
      <View style={ui.between}>
        <Action label="‹ Volver" kind="outline" onPress={back} style={{ borderRadius: 99, minHeight: 40 }} />
        {row && <Action kind="danger" label="Eliminar" onPress={() => setSheet('delete')} />}
      </View>
      {row ? (
        <>
          <View style={{ gap: 6 }}>
            <Eyebrow size={12}>{row.category?.name ?? 'Sin categoría'} · {row.store}</Eyebrow>
            <Title size={30}>{row.product.name}</Title>
            <Copy face="monoMedium" size={18} color={palette.text}>{row.price} · {formatDate(row.product.purchaseDate)}</Copy>
          </View>
          <WarrantyTimeline row={row} today={query.today} extend={() => setSheet('extend')} />
          <View style={{ gap: 10 }}>
            <Eyebrow>Recibo</Eyebrow>
            {row.receipt ? (
              <Card style={[ui.row, { gap: 14, padding: 12 }]}>
                {row.receipt.fileUri.startsWith('sample:') ?
                  <ReceiptPaper store={row.store.toUpperCase()} total={row.price} />
                  : <Image source={{ uri: row.receipt.fileUri }} accessibilityLabel="Recibo de compra" contentFit="contain"
                    style={{ width: 74, height: 96, borderRadius: 4 }} />}
                <View style={[ui.flex, { gap: 3 }]}>
                  <Copy size={14} face="medium" numberOfLines={2}>{row.receipt.fileName}</Copy>
                  <Copy size={12.5} color={palette.muted}>Guardado en el dispositivo</Copy>
                </View>
              </Card>
            ) : <Action kind="dashed" label="Sin recibo · Adjuntar foto" onPress={() => void attachPhoto()}
              disabled={attach.isPending} style={{ borderRadius: 18, minHeight: 60 }} />}
          </View>
          <PurchaseReminders row={row} today={query.today} />
          <Action label="Exportar PDF para reclamo" onPress={() => setSheet('claim')} />
          {sheet === 'extend' && <ExtendWarrantySheet row={row} today={query.today} onClose={() => setSheet(undefined)} />}
          {sheet === 'claim' && <ClaimDocumentSheet row={row} today={query.today} onClose={() => setSheet(undefined)} />}
          {sheet === 'delete' && <Sheet title="Eliminar compra" onClose={() => setSheet(undefined)}>
            <Copy>Se eliminará la compra de {row.product.name} y sus datos asociados.</Copy>
            <Action label="Eliminar compra" disabled={remove.isPending}
              onPress={() => remove.mutate([row.product.id], {
                onSuccess: () => { setSheet(undefined); back(); flash('Compra eliminada'); },
                onError: () => { setSheet(undefined); flash('No se pudo eliminar la compra.'); },
              })} />
            <Action label="Cancelar" kind="link" onPress={() => setSheet(undefined)} />
          </Sheet>}
        </>
      ) : query.data ? <Copy color={palette.muted}>No encontramos esta compra.</Copy>
        : <QueryFeedback error={query.isError} retry={() => void query.refetch()} />}
    </Page>
  );
}
