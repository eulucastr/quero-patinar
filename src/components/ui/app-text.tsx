import { Text, type TextProps } from 'react-native';

import { typography, useAppTheme, type Colors } from '@/theme';

type Props = TextProps & {
  variant?: keyof typeof typography;
  color?: keyof Colors;
};

export function AppText({ variant = 'body', color = 'text', style, ...props }: Props) {
  const { colors } = useAppTheme();
  return <Text style={[typography[variant], { color: colors[color] }, style]} {...props} />;
}
