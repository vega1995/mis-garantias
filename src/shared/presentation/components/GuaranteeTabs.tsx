import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGuaranteeTheme } from '../constants/guarantee-theme';
import { Copy, ui } from './guarantee-ui';

const tabs = [
  { name: 'index', label: 'Resumen', glyph: '◐', href: '/' },
  { name: 'compras', label: 'Compras', glyph: '≡', href: '/compras' },
  { name: 'ajustes', label: 'Ajustes', glyph: '⚙', href: '/ajustes' },
] as const;

function TabBar({ activeRoute }: { activeRoute: string | undefined }) {
  const { palette } = useGuaranteeTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[ui.row, { position: 'absolute', left: 16, right: 16,
      bottom: Math.max(30, insets.bottom), gap: 10 }]}>
      <View accessibilityRole="tablist" style={[ui.row, { flex: 1, gap: 0, padding: 5,
        backgroundColor: palette.nav, borderColor: palette.border, borderWidth: 1, borderRadius: 100,
        boxShadow: '0 8px 24px rgba(27,26,23,0.12)' }]}>
        {tabs.map(({ name, label, glyph, href }) => {
          const active = activeRoute === name;
          const color = active ? palette.onPrimary : palette.text;
          return (
            <Pressable key={name} accessibilityRole="tab" accessibilityLabel={label}
              aria-selected={active} accessibilityState={{ selected: active }} onPress={() => router.navigate(href)}
              style={[ui.center, { flex: 1, height: 50, borderRadius: 100, gap: 2,
                backgroundColor: active ? palette.primary : 'transparent' }]}>
              <Copy face="monoMedium" size={15} color={color} style={{ lineHeight: 15 }}>{glyph}</Copy>
              <Copy face="medium" size={11} color={color}>{label}</Copy>
            </Pressable>
          );
        })}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Nueva compra" onPress={() => router.push('/nueva-compra')}
        style={[ui.center, { width: 60, height: 60, borderRadius: 30, backgroundColor: palette.primary,
          boxShadow: '0 8px 24px rgba(27,26,23,0.30)' }]}>
        <Copy size={30} color={palette.onPrimary} style={{ lineHeight: 36 }}>+</Copy>
      </Pressable>
    </View>
  );
}

export function GuaranteeTabs() {
  const { palette } = useGuaranteeTheme();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: palette.bg } }}
      tabBar={({ state }) => <TabBar activeRoute={state.routes[state.index]?.name} />}>
      {tabs.map(({ name, label }) => <Tabs.Screen key={name} name={name} options={{ title: label }} />)}
    </Tabs>
  );
}
