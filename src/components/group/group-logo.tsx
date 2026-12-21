import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { radius, useAppTheme } from '@/theme';

export function GroupLogo({ uri, size = 56 }: { uri: string | null; size?: number }) {
  const { colors } = useAppTheme();
  const shape = { width: size, height: size, borderRadius: radius.pill };

  if (uri) return <Image source={{ uri }} style={shape} accessibilityLabel="Logo do grupo" />;

  return (
    <View style={[styles.placeholder, shape, { backgroundColor: colors.accent }]}>
      <Ionicons name="people" size={size / 2} color={colors.onAccent} />
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
