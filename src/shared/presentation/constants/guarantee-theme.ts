import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from '@/settings/presentation/hooks/use-settings';

export const lightPalette = {
  bg: '#F4F1EA', shell: '#E7E2D8', ink: '#1B1A17', card: '#FFFDF8', text: '#4A473F', muted: '#6E6A60',
  border: 'rgba(27,26,23,0.08)', line: 'rgba(27,26,23,0.06)', input: 'rgba(27,26,23,0.15)',
  chip: '#ECE7DC', track: '#E9E4D9', primary: '#1B1A17', onPrimary: '#F4F1EA', onPrimaryMuted: '#CFC9BB',
  shade: '#B9B3A5', green: '#22694C', greenSoft: '#DCEBDF', amber: '#8A5208', amberSoft: '#F6E5C4',
  red: '#9A3523', redSoft: '#F2DAD3', switchOff: '#D6D0C3', nav: 'rgba(255,253,248,0.95)',
};

const darkPalette: typeof lightPalette = {
  bg: '#25231F', shell: '#181714', ink: '#F4F1EA', card: '#302D27', text: '#E2DBCB', muted: '#C2B8A7',
  border: 'rgba(244,241,234,0.12)', line: 'rgba(244,241,234,0.10)', input: 'rgba(244,241,234,0.24)',
  chip: '#423D33', track: '#3C382F', primary: '#F4F1EA', onPrimary: '#1B1A17', onPrimaryMuted: '#4A473F',
  shade: '#6E6A60', green: '#9DD8B6', greenSoft: '#214835', amber: '#F3C471', amberSoft: '#523A1C',
  red: '#F4A091', redSoft: '#532D25', switchOff: '#5B5549', nav: 'rgba(48,45,39,0.96)',
};

export const faces = {
  body: 'Geist', medium: 'GeistMedium', heading: 'BricolageBold', subheading: 'BricolageSemibold',
  mono: 'GeistMono', monoMedium: 'GeistMonoMedium',
};

export const GuaranteeThemeContext = createContext({ palette: lightPalette, dark: false });

export function useGuaranteeTheme() {
  return useContext(GuaranteeThemeContext);
}

export function useResolvedGuaranteeTheme() {
  const theme = useSettings().data?.theme;
  const system = useColorScheme();
  const dark = theme === 'dark' || (theme === 'system' && system === 'dark');
  return { palette: dark ? darkPalette : lightPalette, dark };
}
