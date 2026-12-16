import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { HistoryEntry } from '../../domain/types';
import { useApp } from '../../state/AppContext';
import { colors, radius, spacing, statusStyles } from '../../theme/theme';

function formatDate(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function HistoryItem({ entry, onPress }: { entry: HistoryEntry; onPress: () => void }) {
  const s = statusStyles[entry.status];
  return (
    <Pressable
      testID={`history-${entry.code}`}
      accessibilityRole="button"
      accessibilityLabel={`${entry.name}, ${s.title}`}
      onPress={onPress}
      style={styles.item}
    >
      <View style={[styles.badge, { backgroundColor: s.bg }]}>
        <Text style={styles.badgeText}>{s.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {entry.brand ? `${entry.brand} · ` : ''}
          {formatDate(entry.scannedAt)}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HistoryScreen() {
  const router = useRouter();
  const { history, clearHistory } = useApp();

  return (
    <FlatList
      data={history}
      keyExtractor={(item) => item.code}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <Text style={styles.empty} testID="history-empty">
          Nie zeskanowano jeszcze żadnego produktu.
        </Text>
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
  list: { padding: spacing.md, gap: spacing.sm },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.xl, fontSize: 15 },
  clear: { alignSelf: 'center', padding: spacing.md, marginTop: spacing.sm },
  clearText: { color: '#B3261E', fontSize: 15, fontWeight: '600' },
});
