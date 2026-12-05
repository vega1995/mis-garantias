import { useIsFocused } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { faces, useGuaranteeTheme } from '../constants/guarantee-theme';

export function Copy({ face = 'body', size = 15, color, style, ...props }: TextProps & {
  face?: keyof typeof faces; size?: number; color?: string;
}) {
  const { palette } = useGuaranteeTheme();
  return <Text {...props} style={[{ color: color ?? palette.ink, fontFamily: faces[face], fontSize: size, lineHeight: Math.ceil(size * 1.3), includeFontPadding: false }, style]} />;
}

export function Title({ children, size = 34 }: PropsWithChildren<{ size?: number }>) {
  return <Copy accessibilityRole="header" face="heading" size={size} style={{ lineHeight: Math.ceil(size * 1.08), letterSpacing: -size * 0.02 }}>{children}</Copy>;
}

export function Eyebrow({ children, size = 11 }: PropsWithChildren<{ size?: number }>) {
  const { palette } = useGuaranteeTheme();
  return <Copy face="monoMedium" size={size} color={palette.muted} style={{ textTransform: 'uppercase', letterSpacing: size * 0.06 }}>{children}</Copy>;
}

export const ui = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  flex: { flex: 1, minWidth: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
});

export function pageTop(inset: number) {
  return Platform.OS === 'web' ? 60 : Math.max(inset, 24);
}

export function Page({ children, gap = 16, tabs = false, top = 8, style }: PropsWithChildren<{
  gap?: number; tabs?: boolean; top?: number; style?: StyleProp<ViewStyle>;
}>) {
  const { palette } = useGuaranteeTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <ScrollView
      aria-hidden={!focused}
      importantForAccessibility={focused ? 'auto' : 'no-hide-descendants'}
      style={[ui.flex, { backgroundColor: palette.bg }, tabs && !focused && { display: 'none' }]}
      contentContainerStyle={[
        { paddingTop: pageTop(insets.top) + top, paddingHorizontal: 20, paddingBottom: tabs ? 120 : Math.max(insets.bottom + 18, 40), gap },
        style,
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, radius = 18 }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; radius?: number }>) {
  const { palette } = useGuaranteeTheme();
  return <View style={[{ backgroundColor: palette.card, borderColor: palette.border, borderWidth: 1, borderRadius: radius }, style]}>{children}</View>;
}

export function Action({ label, onPress, kind = 'primary', disabled, style }: {
  label: string; onPress: () => void; kind?: 'primary' | 'link' | 'danger' | 'outline' | 'dashed';
  disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useGuaranteeTheme();
  const primary = kind === 'primary';
  const outlined = kind === 'outline' || kind === 'dashed';
  const color = primary ? palette.onPrimary : kind === 'danger' ? palette.red : kind === 'link' ? palette.green : palette.ink;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [
      ui.center,
      primary && { backgroundColor: palette.primary, minHeight: 54, borderRadius: 16, paddingHorizontal: 14 },
      outlined && { backgroundColor: kind === 'outline' ? palette.card : 'transparent', borderColor: palette.input,
        borderWidth: 1, borderStyle: kind === 'dashed' ? 'dashed' : 'solid', minHeight: 44, borderRadius: 12, paddingHorizontal: 12 },
      !primary && !outlined && { minHeight: 32 },
      style, (pressed || disabled) && { opacity: 0.65 },
    ]}>
      <Copy size={primary ? 16 : 14} face="medium" color={color}>{label}</Copy>
    </Pressable>
  );
}

export function Choices<T extends string | number>({ choices, value, onChange, variant = 'chips' }: {
  choices: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void;
  variant?: 'chips' | 'segment' | 'square';
}) {
  const { palette } = useGuaranteeTheme();
  const segmented = variant === 'segment';
  return (
    <View style={{ flexDirection: 'row', flexWrap: variant === 'chips' ? 'wrap' : 'nowrap', gap: segmented ? 2 : 6,
      ...(segmented && { backgroundColor: palette.track, padding: 3, borderRadius: 12 }) }}>
      {choices.map((choice) => {
        const active = value === choice.value;
        return (
          <Pressable key={choice.value} onPress={() => onChange(choice.value)} accessibilityRole="button"
            aria-selected={active} accessibilityState={{ selected: active }}
            style={({ pressed }) => [ui.center, {
              flex: variant === 'chips' ? undefined : 1, minHeight: 32, borderRadius: variant === 'chips' ? 100 : 9,
              paddingHorizontal: variant === 'chips' ? 12 : 3, paddingVertical: segmented ? 6 : 7,
              backgroundColor: segmented ? active ? palette.card : 'transparent' : active ? palette.primary : palette.card,
              borderWidth: segmented ? 0 : 1, borderColor: active ? palette.primary : palette.input,
              ...(segmented && active && { boxShadow: '0 1px 3px rgba(27,26,23,0.15)' }),
              opacity: pressed ? 0.68 : 1,
            }]}>
            <Copy size={13} face={variant === 'square' ? 'monoMedium' : segmented ? 'medium' : 'body'}
              color={active && !segmented ? palette.onPrimary : active ? palette.ink : palette.text}
              style={{ textAlign: 'center' }}>{choice.label}</Copy>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, error, accessory, ...props }: TextInputProps & { label: string; error?: string; accessory?: ReactNode }) {
  const { palette } = useGuaranteeTheme();
  return (
    <View style={{ gap: 6 }}>
      <View style={ui.between}><Copy face="medium" size={13} color={palette.text}>{label}</Copy>{accessory}</View>
      <TextInput {...props} accessibilityLabel={label} placeholderTextColor={palette.muted}
        style={[{ height: 48, borderRadius: 12, borderWidth: 1, borderColor: error ? palette.red : accessory ? '#7FBF9B' : palette.input,
          backgroundColor: palette.card, paddingHorizontal: 13, fontSize: 16, fontFamily: faces.body, color: palette.ink }, props.style]} />
      {!!error && <Copy size={12} color={palette.red}>{error}</Copy>}
    </View>
  );
}

export function ToggleRow({ label, detail, value, onChange, mono }: {
  label: string; detail: string; value: boolean; onChange: () => void; mono?: boolean;
}) {
  const { palette } = useGuaranteeTheme();
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} aria-checked={value}
      accessibilityState={{ checked: value }} onPress={onChange}
      style={[ui.row, { gap: 12, paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: palette.line }]}>
      <View style={[ui.flex, { gap: 2 }]}>
        <Copy face="medium">{label}</Copy>
        <Copy face={mono ? 'mono' : 'body'} size={12} color={palette.muted}>{detail}</Copy>
      </View>
      <View style={{ width: 46, height: 28, padding: 3, borderRadius: 99, backgroundColor: value ? '#22694C' : palette.switchOff,
        alignItems: value ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }} />
      </View>
    </Pressable>
  );
}

export function QueryFeedback({ error, retry }: { error: boolean; retry: () => void }) {
  const { palette } = useGuaranteeTheme();
  return error ? (
    <Card style={{ padding: 16, gap: 10 }}>
      <Copy color={palette.red}>No se pudieron cargar los datos.</Copy>
      <Action kind="link" label="Reintentar" onPress={retry} />
    </Card>
  ) : <ActivityIndicator color={palette.green} accessibilityLabel="Cargando" />;
}
