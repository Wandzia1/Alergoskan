import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getAllergen } from '../domain/allergens';
import type { AllergenMatch, MatchSource } from '../domain/types';
import { colors, radius, spacing } from '../theme/theme';

const SOURCE_LABEL: Record<MatchSource, string> = {
  contains: 'zawiera (deklaracja producenta)',
  ingredients: 'wykryto w składzie',
  traces: 'może zawierać śladowe ilości',
};

export function AllergenMatchList({ matches }: { matches: AllergenMatch[] }) {
  if (matches.length === 0) return null;
  return (
    <View style={styles.card} testID="match-list">
      <Text style={styles.heading}>Wykryte alergeny z Twojego profilu</Text>
      {matches.map((m) => (
        <View key={m.allergenId} style={styles.row} testID={`match-${m.allergenId}`}>
          <View style={[styles.dot, m.source === 'traces' ? styles.dotWarn : styles.dotDanger]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{getAllergen(m.allergenId).name}</Text>
            <Text style={styles.source}>
              {SOURCE_LABEL[m.source]}
              {m.source === 'ingredients' && m.evidence ? `: „${m.evidence}”` : ''}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heading: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  dot: { width: 12, height: 12, borderRadius: 6 },
  dotDanger: { backgroundColor: '#B3261E' },
  dotWarn: { backgroundColor: '#C98A0B' },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  source: { fontSize: 14, color: colors.textMuted },
});
