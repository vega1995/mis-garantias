import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Copy, pageTop } from './guarantee-ui';
import { useGuaranteeTheme } from '../constants/guarantee-theme';
import { useNotice } from '../stores/notice.store';

export function Notice() {
  const message = useNotice((state) => state.message);
  const insets = useSafeAreaInsets();
  const { palette } = useGuaranteeTheme();
  if (!message) return null;
  return (
    <View accessibilityLiveRegion="polite" pointerEvents="none" style={{ position: 'absolute', zIndex: 40,
      top: pageTop(insets.top), left: 20, right: 20, backgroundColor: palette.primary, paddingVertical: 13,
      paddingHorizontal: 15, borderRadius: 14, boxShadow: '0 10px 30px rgba(27,26,23,0.25)' }}>
      <Copy size={14} color={palette.onPrimary}>{message}</Copy>
    </View>
  );
}
