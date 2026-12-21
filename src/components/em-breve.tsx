import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export function EmBreve({ titulo, descricao }: { titulo: string; descricao: string }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.titulo, { color: colors.text }]}>{titulo}</Text>
      <Text style={[styles.descricao, { color: colors.text }]}>{descricao}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 24,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '600',
  },
  descricao: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
});
