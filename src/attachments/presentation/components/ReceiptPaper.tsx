import { View } from 'react-native';
import { Copy, ui } from '@/shared/presentation/components/guarantee-ui';

export function ReceiptPaper({ store, item, date, total, large }: {
  store?: string; item?: string; date?: string; total?: string; large?: boolean;
}) {
  return (
    <View style={{
      width: large ? 170 : 74, height: large ? 270 : 96, backgroundColor: '#F7F5EF',
      paddingVertical: large ? 16 : 8, paddingHorizontal: large ? 14 : 7, gap: large ? 7 : 4,
      transform: [{ rotate: '-3deg' }], boxShadow: '0 3px 14px rgba(27,26,23,0.22)',
    }}>
      {!!store && <Copy face="monoMedium" size={large ? 12 : 7} color="#333" style={{ textAlign: 'center' }}>{store}</Copy>}
      {!!date && <Copy face="mono" size={9} color="#777" style={{ textAlign: 'center' }}>{date}</Copy>}
      <View style={{ height: 2, backgroundColor: '#ddd' }} />
      {!!item && <View style={ui.between}>
        <Copy face="mono" size={9} color="#333" style={ui.flex}>{item}</Copy>
        <Copy face="mono" size={9} color="#333">{total}</Copy>
      </View>}
      {[70, 100, 55].map((width) =>
        <View key={width} style={{ height: 2, width: `${width}%`, backgroundColor: '#ddd' }} />)}
      {!!total && <View style={[ui.between, { marginTop: 'auto' }]}>
        <Copy face="monoMedium" size={large ? 11 : 6} color="#333">TOTAL</Copy>
        <Copy face="monoMedium" size={large ? 11 : 6} color="#333">{total}</Copy>
      </View>}
    </View>
  );
}
