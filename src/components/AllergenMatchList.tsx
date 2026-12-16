import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getAllergen } from '../domain/allergens';
import type { AllergenMatch, MatchSource } from '../domain/types';
import { colors, fonts, radius, spacing } from '../theme/theme';
import { AllergenIcon } from './AllergenIcon';

const SOURCE: Record<MatchSource, { tag: string; description: string; bg: string }> = {
  contains: { tag: 'ZAWIERA', description: 'deklaracja producenta', bg: colors.danger },
  ingredients: { tag: 'ZAWIERA', description: 'wykryto w składzie', bg: colors.danger },
  traces: { tag: 'MOŻE ZAWIERAĆ', description: 'może zawierać śladowe ilości', bg: colors.warning },
};

export function AllergenMatchList({ matches }: { matches: AllergenMatch[] }) {
  if (matches.length === 0) return null;
  return (
    <View style={styles.list} testID="match-list">
      <Text style={styles.heading}>WYKRYTE ALERGENY</Text>
      {matches.map((m) => {
        const source = SOURCE[m.source];
        const allergen = getAllergen(m.allergenId);
        return (
          <View
            key={m.allergenId}
            style={styles.row}
            testID={`match-${m.allergenId}`}
            accessible
            accessibilityLabel={`${allergen.name}: ${source.description}`}
          >
            <View style={styles.iconBox}>
              <AllergenIcon id={m.allergenId} color={source.bg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{allergen.name}</Text>
              <Text style={styles.source}>
                {source.description}
                {m.source === 'ingredients' && m.evidence ? `: „${m.evidence}”` : ''}
              </Text>
            </View>
            <View style={[styles.tag, { backgroundColor: source.bg }]}>
              <Text style={styles.tagText}>{source.tag}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  heading: { fontSize: 12, letterSpacing: 1.5, color: colors.textMuted, fontFamily: fonts.semibold, marginBottom: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md + 2,
    backgroundColor: colors.surface,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 17, color: colors.text, fontFamily: fonts.semibold },
  source: { fontSize: 13, color: colors.textMuted, marginTop: 1, fontFamily: fonts.regular },
  tag: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8 },
  tagText: { fontSize: 11, color: colors.onAccent, fontFamily: fonts.bold, letterSpacing: 0.5 },
});
