import { useColorScheme } from 'react-native';

// Única fonte de cores, espaçamentos e tipografia do app. Regras em docs/design.md.

const roxo = '#5B2EE5';
const lima = '#C6F432';
const tinta = '#241252';

const light = {
  primary: roxo, // preenchimentos (botões, pinos)
  onPrimary: '#FFFFFF',
  tint: roxo, // texto e ícones destacados sobre o fundo
  accent: lima,
  onAccent: tinta,
  text: tinta,
  textMuted: '#625B7A',
  background: '#F7F5FD',
  surface: '#FFFFFF',
  border: '#E4DFF4',
  danger: '#B3261E',
  success: '#1B7A3D',
};

export type Colors = typeof light;

const dark: Colors = {
  primary: roxo,
  onPrimary: '#FFFFFF',
  tint: '#B29BFF',
  accent: lima,
  onAccent: tinta,
  text: '#F3F0FF',
  textMuted: '#B1A9CC',
  background: '#120C24',
  surface: '#1D1536',
  border: '#332955',
  danger: '#FF8A80',
  success: '#7EE0A1',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { md: 12, lg: 20, pill: 999 } as const;

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
} as const;

export const typography = {
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32 },
  subtitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
} as const;

export function useAppTheme() {
  const isDark = useColorScheme() === 'dark';
  return { isDark, colors: isDark ? dark : light };
}
