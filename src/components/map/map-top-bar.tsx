import Ionicons from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { MODALITIES, type Profile } from '@/lib/profile';
import { radius, shadow, spacing, typography, useAppTheme } from '@/theme';

export type Filter = {
  kind: 'all' | 'spot' | 'group';
  modality: Profile['modalities'][number] | null;
};

export type SearchItem = { id: string; name: string; kind: 'spot' | 'group' };

type Props = {
  filter: Filter;
  onFilter: (filter: Filter) => void;
  items: SearchItem[];
  onPick: (item: SearchItem) => void;
  onLocate: () => void;
  locating: boolean;
};

/** Sem acentos, para "praca" encontrar "Praça". */
function normalize(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function MapTopBar({ filter, onFilter, items, onPick, onLocate, locating }: Props) {
  const { colors } = useAppTheme();
  const [search, setSearch] = useState('');
  const term = normalize(search.trim());
  const results = term ? items.filter((item) => normalize(item.name).includes(term)).slice(0, 5) : [];
  const surface = { backgroundColor: colors.surface };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={styles.row}>
        <View style={[styles.search, shadow, surface]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            accessibilityLabel="Buscar no mapa"
            placeholder="Buscar no mapa"
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCorrect={false}
            style={[styles.input, { color: colors.text }]}
          />
          {!!search && (
            <Pressable accessibilityLabel="Limpar busca" hitSlop={8} onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Minha localização"
          disabled={locating}
          onPress={onLocate}
          style={[styles.round, shadow, surface, locating && styles.busy]}>
          <Ionicons name="navigate" size={20} color={colors.text} />
        </Pressable>
      </View>

      {!!term && (
        <Card>
          {results.length === 0 && <AppText color="textMuted">Nada encontrado.</AppText>}
          {results.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              style={styles.result}
              onPress={() => {
                Keyboard.dismiss();
                setSearch('');
                onPick(item);
              }}>
              <Ionicons
                name={item.kind === 'spot' ? 'location' : 'people'}
                size={18}
                color={colors[item.kind]}
              />
              <AppText numberOfLines={1} style={styles.resultName}>
                {item.name}
              </AppText>
              <AppText variant="label" color="textMuted">
                {item.kind === 'spot' ? 'Pico' : 'Grupo'}
              </AppText>
            </Pressable>
          ))}
        </Card>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chips}>
        <Chip
          label="Tudo"
          selected={filter.kind === 'all' && !filter.modality}
          onPress={() => onFilter({ kind: 'all', modality: null })}
        />
        <Chip
          label="Picos"
          tone="spot"
          selected={filter.kind === 'spot'}
          onPress={() => onFilter({ kind: 'spot', modality: null })}
        />
        <Chip
          label="Grupos"
          tone="group"
          selected={filter.kind === 'group'}
          onPress={() => onFilter({ kind: 'group', modality: null })}
        />
        {/* Só os picos têm modalidades. */}
        {MODALITIES.map(({ value, label }) => (
          <Chip
            key={value}
            label={label}
            tone="spot"
            selected={filter.modality === value}
            onPress={() =>
              onFilter(
                filter.modality === value
                  ? { kind: 'all', modality: null }
                  : { kind: 'spot', modality: value },
              )
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  search: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
  },
  round: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  busy: {
    opacity: 0.5,
  },
  result: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  resultName: {
    flex: 1,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
