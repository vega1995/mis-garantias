import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { GeistMono_400Regular } from '@expo-google-fonts/geist-mono/400Regular';
import { GeistMono_500Medium } from '@expo-google-fonts/geist-mono/500Medium';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Platform, View } from 'react-native';

import { GuaranteeThemeContext, useResolvedGuaranteeTheme } from '../constants/guarantee-theme';
import { Notice } from './Notice';

const fontAssets = {
  BricolageBold: BricolageGrotesque_700Bold,
  BricolageSemibold: BricolageGrotesque_600SemiBold,
  Geist: Geist_400Regular,
  GeistMedium: Geist_500Medium,
  GeistMono: GeistMono_400Regular,
  GeistMonoMedium: GeistMono_500Medium,
};

export function AppShell() {
  const theme = useResolvedGuaranteeTheme();
  const { palette, dark } = theme;
  const [fontsReady, fontError] = useFonts(fontAssets);
  return (
    <GuaranteeThemeContext.Provider value={theme}>
      <View style={{ flex: 1, backgroundColor: palette.shell, alignItems: 'center' }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <View style={{ flex: 1, backgroundColor: palette.bg, width: '100%',
          maxWidth: Platform.OS === 'web' ? 402 : 620, overflow: 'hidden' }}>
          {fontsReady || fontError ? (
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.bg } }} />
          ) : <ActivityIndicator style={{ flex: 1 }} color={palette.green} />}
          <Notice />
        </View>
      </View>
    </GuaranteeThemeContext.Provider>
  );
}
