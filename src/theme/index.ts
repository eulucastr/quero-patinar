import { useColorScheme } from 'react-native';

// Única fonte de cores, espaçamentos e tipografia do app. Regras em docs/design.md.

const nearBlack = '#111114';

// Cores de destaque: cada uma identifica um tipo de conteúdo.
const highlights = {
  spot: '#0A9396',
  onSpot: nearBlack,
  group: '#EE9B00',
  onGroup: nearBlack,
  event: '#AE2012',
  onEvent: '#FFFFFF',
};

const light = {
  primary: nearBlack, // ações principais e barra de navegação
  onPrimary: '#FFFFFF',
  tint: nearBlack, // texto e ícones sobre o fundo
  accent: '#EFEFF2', // ações secundárias
  onAccent: nearBlack,
  text: nearBlack,
  textMuted: '#63636E',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  border: '#E6E6EA',
  danger: '#AE2012',
  success: '#1B7A3D',
  ...highlights,
};

export type Colors = typeof light;

const dark: Colors = {
  primary: '#F5F5F7',
  onPrimary: nearBlack,
  tint: '#F5F5F7',
  accent: '#2A2A30',
  onAccent: '#F5F5F7',
  text: '#F5F5F7',
  textMuted: '#A2A2AD',
  background: nearBlack,
  surface: '#1C1C21',
  border: '#2F2F36',
  danger: '#FF8A80',
  success: '#7EE0A1',
  ...highlights,
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { md: 16, lg: 28, pill: 999 } as const;

export const shadow = { boxShadow: '0px 4px 18px rgba(0, 0, 0, 0.12)' } as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const typography = {
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  subtitle: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
} as const;

export function useAppTheme() {
  const isDark = useColorScheme() === 'dark';
  return { isDark, colors: isDark ? dark : light };
}
