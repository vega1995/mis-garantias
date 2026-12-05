import { useState } from 'react';
import { View } from 'react-native';

import { ReceiptPaper } from '@/attachments/presentation/components/ReceiptPaper';
import type { PurchaseRowData } from '@/products/presentation/hooks/use-purchases';
import { Action, Copy, ui } from '@/shared/presentation/components/guarantee-ui';
import { Sheet } from '@/shared/presentation/components/Sheet';
import { useAppServices } from '@/shared/presentation/providers/app-provider';
import { useNotice } from '@/shared/presentation/stores/notice.store';
import { formatDate } from '@/shared/presentation/utils/format';
import { warrantyLabels } from '@/warranties/presentation/components/WarrantyBadge';

export function ClaimDocumentSheet({ row, today, onClose }: { row: PurchaseRowData; today: string; onClose: () => void }) {
  const [sharing, setSharing] = useState(false);
  const { documents } = useAppServices();
  const flash = useNotice((state) => state.show);
  const fields = [
    ['Producto', row.product.name], ['Tienda', row.store], ['Fecha compra', formatDate(row.product.purchaseDate)],
    ['Precio', row.price], ['Garantía hasta', row.end ? `${formatDate(row.end)} (${warrantyLabels[row.status]})` : 'Sin garantía'],
    ['Cobertura', row.segments.map((segment) => `${segment.durationMonths} m ${segment.type === 'manufacturer' ? 'fábrica' : segment.provider}`).join(' + ') || 'Sin cobertura'],
  ] as const;
  async function share() {
    setSharing(true);
    try {
      const pdf = await documents.createClaimPdf(formatDate(today), fields, row.receipt);
      await documents.shareFile('solicitud-de-garantia.pdf', pdf, 'application/pdf');
      onClose();
      flash('PDF de reclamo preparado');
    } catch {
      flash('No se pudo compartir el PDF.');
    } finally {
      setSharing(false);
    }
  }
  return (
    <Sheet title="Documento de reclamo" onClose={onClose}>
      <View style={{ backgroundColor: '#fff', borderRadius: 6, padding: 18, gap: 12,
        boxShadow: '0 4px 18px rgba(27,26,23,0.12)' }}>
        <View style={[ui.between, { borderBottomWidth: 2, borderBottomColor: '#1B1A17', paddingBottom: 8 }]}>
          <Copy size={15} face="heading" color="#1B1A17">Solicitud de garantía</Copy>
          <Copy size={9} face="mono" color="#1B1A17">{formatDate(today).toUpperCase()}</Copy>
        </View>
        <View style={{ gap: 5 }}>
          {fields.map(([label, value]) => <View style={{ flexDirection: 'row', gap: 10 }} key={label}>
            <Copy face="mono" size={10.5} color="#6E6A60" style={{ width: 88 }}>{label}</Copy>
            <Copy face="mono" size={10.5} color="#1B1A17" style={ui.flex}>{value}</Copy>
          </View>)}
        </View>
        {row.receipt && <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 }}>
          <View style={{ width: 54, height: 72, overflow: 'hidden' }}><ReceiptPaper /></View>
          <Copy size={9} face="mono" color="#6E6A60" style={ui.flex}>Anexo: {row.receipt.fileName}</Copy>
        </View>}
      </View>
      <Action label="Compartir PDF" disabled={sharing} onPress={() => void share()} />
    </Sheet>
  );
}
