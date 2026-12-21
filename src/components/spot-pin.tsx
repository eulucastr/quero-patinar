import Ionicons from '@react-native-vector-icons/ionicons';
import { StyleSheet, View } from 'react-native';

import { radius, useAppTheme } from '@/theme';

export function SpotPin({ selected }: { selected: boolean }) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.pin, { backgroundColor: selected ? colors.accent : colors.primary }]}>
      <Ionicons name="location" size={20} color={selected ? colors.onAccent : colors.onPrimary} />
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    borderRadius: radius.pill,
  },
});
