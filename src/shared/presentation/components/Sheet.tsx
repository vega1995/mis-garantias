import type { PropsWithChildren } from 'react';
import { Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGuaranteeTheme } from '../constants/guarantee-theme';
import { Title } from './guarantee-ui';

export function Sheet({ title, onClose, children }: PropsWithChildren<{ title: string; onClose: () => void }>) {
  const { palette } = useGuaranteeTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ flex: 1, justifyContent: 'flex-end', width: '100%', maxWidth: Platform.OS === 'web' ? 402 : 620 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose}
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(27,26,23,0.40)' }} />
          <View accessibilityViewIsModal style={{ maxHeight: '86%', borderTopLeftRadius: 28, borderTopRightRadius: 28,
            backgroundColor: palette.bg, overflow: 'hidden' }}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
              gap: 16, paddingTop: 10, paddingHorizontal: 20, paddingBottom: Math.max(40, insets.bottom + 14),
            }}>
              <View style={{ width: 40, height: 5, borderRadius: 5, backgroundColor: palette.input, alignSelf: 'center' }} />
              <Title size={24}>{title}</Title>
              {children}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}
