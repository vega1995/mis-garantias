import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReceiptPaper } from '@/attachments/presentation/components/ReceiptPaper';
import { Action, Copy, Page, pageTop, ui } from '@/shared/presentation/components/guarantee-ui';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { formatDate, formatMoney } from '@/shared/presentation/utils/format';

export const samples = [
  { store: 'Falabella', name: 'Hervidor Oster', date: '2026-11-18', total: 34990 },
  { store: 'Paris', name: 'Smart TV 55″', date: '2026-11-12', total: 429990 },
  { store: 'Sodimac', name: 'Aspiradora', date: '2026-10-30', total: 119990 },
];

export type Sample = typeof samples[number];
const galleryColors = ['#6B6458', '#8A8172', '#4F4A42', '#A39886', '#5E584E', '#7A7265', '#94897A', '#565047', '#837A6C'];

export function ReceiptCapture({ mode, sample = samples[0], back, read, choosePhoto }: {
  mode: 'camera' | 'gallery' | 'reading'; sample?: Sample;
  back: () => void; read: (sample: Sample) => void; choosePhoto: () => void;
}) {
  const { palette } = useGuaranteeTheme();
  const insets = useSafeAreaInsets();
  const [scan] = useState(() => new Animated.Value(20));
  useEffect(() => {
    if (mode !== 'reading') return;
    const timing = { duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: Platform.OS !== 'web' };
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(scan, { ...timing, toValue: 238 }),
      Animated.timing(scan, { ...timing, toValue: 20 }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [mode, scan]);

  const receipt = <ReceiptPaper large store={sample.store.toUpperCase()}
    item={sample.name} date={formatDate(sample.date)} total={formatMoney(sample.total * 100, 'CLP')} />;

  if (mode === 'gallery') return (
    <Page top={2}>
      <View style={ui.between}>
        <Action kind="link" label="Cancelar" onPress={back} />
        <Copy face="subheading" size={17}>Fotos recientes</Copy><View style={{ width: 60 }} />
      </View>
      <View style={{ gap: 4 }}>
        {[0, 3, 6].map((start) => (
          <View key={start} style={{ flexDirection: 'row', gap: 4 }}>
            {galleryColors.slice(start, start + 3).map((color, index) => (
              <Pressable key={color} accessibilityRole="button" accessibilityLabel={`Recibo de ejemplo ${start + index + 1}`}
                onPress={() => read(samples[index])}
                style={[ui.center, { backgroundColor: color, flex: 1, aspectRatio: 1 }]}>
                <View style={{ width: '46%', height: '72%', backgroundColor: '#F7F5EF', padding: 6, gap: 3,
                  boxShadow: '0 3px 8px rgba(0,0,0,0.25)', transform: [{ rotate: `${((start + index) * 7) % 11 - 5}deg` }] }}>
                  {[100, 70, 100, 50].map((width, line) =>
                    <View key={line} style={{ height: line === 0 ? 3 : 2, backgroundColor: line === 0 ? '#bbb' : '#ddd', width: `${width}%` }} />)}
                </View>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <Action kind="link" label="Elegir foto del dispositivo" onPress={choosePhoto} />
    </Page>
  );

  if (mode === 'camera') return (
    <View style={{ flex: 1, backgroundColor: '#111', paddingTop: pageTop(insets.top) + 2,
      paddingBottom: Math.max(insets.bottom + 12, 42) }}>
      <StatusBar style="light" />
      <View style={[ui.between, { paddingHorizontal: 20 }]}>
        <Pressable accessibilityRole="button" onPress={back} style={[ui.center, { backgroundColor: '#363532',
          height: 36, paddingHorizontal: 14, borderRadius: 99 }]}>
          <Copy size={14} color="#fff">Cancelar</Copy>
        </Pressable>
        <Copy size={12} face="monoMedium" color="#bbb">Encuadra el recibo</Copy>
      </View>
      <View style={[ui.center, { flex: 1, backgroundColor: '#2A2824', borderRadius: 18,
        marginVertical: 16, marginHorizontal: 28, overflow: 'hidden' }]}>
        {receipt}
        <View pointerEvents="none" style={{ position: 'absolute', inset: 22, borderWidth: 2,
          borderColor: 'rgba(255,255,255,0.7)', borderRadius: 14 }} />
      </View>
      <Pressable accessibilityLabel="Tomar foto" accessibilityRole="button" onPress={() => read(sample)}
        style={{ alignSelf: 'center', width: 76, height: 76, borderRadius: 38, borderColor: '#fff', borderWidth: 4, padding: 4, marginTop: 16 }}>
        <View style={{ flex: 1, borderRadius: 99, backgroundColor: '#fff' }} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={choosePhoto} style={{ alignSelf: 'center', padding: 10 }}>
        <Copy size={13} color="#eee">Usar cámara del dispositivo</Copy>
      </Pressable>
    </View>
  );

  return (
    <View style={[ui.center, { flex: 1, backgroundColor: palette.bg, gap: 26, padding: 40 }]}>
      <View style={{ width: 180, height: 280, alignItems: 'center', justifyContent: 'center' }}>
        {receipt}
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: '#22694C',
          boxShadow: '0 0 14px 3px rgba(34,105,76,0.5)', transform: [{ translateY: scan }] }} />
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Copy size={20} face="subheading">Leyendo el recibo…</Copy>
        <Copy size={12} face="mono" color={palette.muted}>Extrayendo tienda, fecha y total</Copy>
      </View>
    </View>
  );
}
