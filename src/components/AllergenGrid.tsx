import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ALLERGENS, type AllergenId } from '../domain/allergens';
import { colors, fonts, radius } from '../theme/theme';
import { AllergenIcon } from './AllergenIcon';
import { CheckIcon } from './Icons';

interface Props {
  selected: AllergenId[];
  onToggle: (id: AllergenId) => void;
}

/** Siatka 14 kafelków alergenów – używana w profilu i na ekranie powitalnym. */
export function AllergenGrid({ selected, onToggle }: Props) {
  return (
    <View style={styles.grid}>
      {ALLERGENS.map((allergen) => {
        const isOn = selected.includes(allergen.id);
        return (
          <Pressable
            key={allergen.id}
            testID={`allergen-switch-${allergen.id}`}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isOn }}
            accessibilityLabel={allergen.name}
            accessibilityHint={allergen.description}
            onPress={() => onToggle(allergen.id)}
            style={({ pressed }) => [styles.tile, isOn && styles.tileOn, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.tileTop}>
              <AllergenIcon id={allergen.id} size={26} color={isOn ? colors.primaryText : colors.textSecondary} />
              <View style={[styles.check, isOn && styles.checkOn]}>
                {isOn ? <CheckIcon size={14} color={colors.primary} strokeWidth={3.2} /> : null}
              </View>
            </View>
            <Text style={[styles.name, isOn && styles.nameOn]} numberOfLines={2}>
              {allergen.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48%',
    flexGrow: 1,
    minHeight: 92,
    borderRadius: radius.md + 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    justifyContent: 'space-between',
    gap: 10,
  },
  tileOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primaryText, borderColor: colors.primaryText },
  name: { fontSize: 15, lineHeight: 19, color: colors.text, fontFamily: fonts.semibold },
  nameOn: { color: colors.primaryText },
});
