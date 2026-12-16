import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRightIcon, HistoryIcon } from '../../components/Icons';
import { formatDateTime } from '../../domain/format';
import type { HistoryEntry } from '../../domain/types';
import { useApp } from '../../state/AppContext';
import { colors, fonts, radius, spacing, statusStyles } from '../../theme/theme';

function HistoryItem({ entry, onPress }: { entry: HistoryEntry; onPress: () => void }) {
  const s = statusStyles[entry.status];
  return (
    <Pressable
      testID={`history-${entry.code}`}
      accessibilityRole="button"
      accessibilityLabel={`${entry.name}, ${s.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.surfaceRaised }]}
    >
      <View style={[styles.statusBar, { backgroundColor: s.bg }]} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.name}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.tag, { backgroundColor: s.bg }]}>
            <Text style={[styles.tagText, { color: s.fg }]}>{s.label}</Text>
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {formatDateTime(entry.scannedAt)}
          </Text>
        </View>
      </View>
      <ChevronRightIcon size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { history, clearHistory } = useApp();

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={history}
      keyExtractor={(item) => item.code}
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 20 }]}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Historia
          </Text>
          <Text style={styles.subtitle}>Ostatnio sprawdzone produkty (do 50)</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty} testID="history-empty">
          <HistoryIcon size={40} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Pusto.</Text>
          <Text style={styles.emptyText}>Nie zeskanowano jeszcze żadnego produktu.</Text>
        </View>
      }
      ListFooterComponent={
        history.length > 0 ? (
          <Pressable accessibilityRole="button" testID="clear-history" onPress={clearHistory} style={styles.clear}>
            <Text style={styles.clearText}>Wyczyść historię</Text>
          </Pressable>
        ) : undefined
      }
      renderItem={({ item }) => (
        <HistoryItem
          entry={item}
          onPress={() => router.push({ pathname: '/product/[code]', params: { code: item.code } })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 22, paddingBottom: spacing.xl, gap: 10 },
  header: { marginBottom: 10, gap: 4 },
  title: { fontSize: 40, letterSpacing: -1.5, color: colors.text, fontFamily: fonts.bold },
  subtitle: { fontSize: 15, color: colors.textSecondary, fontFamily: fonts.regular },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    paddingRight: 14,
    borderRadius: radius.md + 2,
    overflow: 'hidden',
  },
  statusBar: { width: 5, alignSelf: 'stretch' },
  name: { fontSize: 17, color: colors.text, fontFamily: fonts.semibold },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tagText: { fontSize: 11, letterSpacing: 0.5, fontFamily: fonts.bold },
  meta: { fontSize: 13, color: colors.textMuted, fontFamily: fonts.regular },
  empty: { alignItems: 'center', marginTop: 60, gap: 10 },
  emptyTitle: { fontSize: 28, color: colors.text, fontFamily: fonts.bold },
  emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', fontFamily: fonts.regular },
  clear: { alignSelf: 'center', padding: spacing.md, marginTop: spacing.sm, minHeight: 48 },
  clearText: { color: colors.dangerSoft, fontSize: 15, fontFamily: fonts.semibold },
});
