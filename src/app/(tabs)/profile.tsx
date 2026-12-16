import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ALLERGENS } from '../../domain/allergens';
import { useApp } from '../../state/AppContext';
import { colors, radius, spacing } from '../../theme/theme';

export default function ProfileScreen() {
  const { profile, toggleAllergen } = useApp();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.intro}>
        Zaznacz alergeny, których unikasz. Lista obejmuje 14 alergenów, które zgodnie z rozporządzeniem (UE) nr
        1169/2011 muszą być wyróżnione na etykiecie.
      </Text>

      <View style={styles.card}>
        {ALLERGENS.map((allergen, index) => {
          const selected = profile.includes(allergen.id);
          return (
            <View
              key={allergen.id}
              style={[styles.row, index < ALLERGENS.length - 1 && styles.separator]}
              testID={`allergen-row-${allergen.id}`}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{allergen.name}</Text>
                <Text style={styles.desc}>{allergen.description}</Text>
              </View>
              <Switch
                testID={`allergen-switch-${allergen.id}`}
                accessibilityLabel={`${allergen.name}: ${selected ? 'zaznaczony' : 'niezaznaczony'}`}
                value={selected}
                onValueChange={() => toggleAllergen(allergen.id)}
                trackColor={{ true: colors.primary, false: '#C5CCD6' }}
              />
            </View>
          );
        })}
      </View>

      <Text style={styles.privacy}>
        🔒 Twój profil jest zapisywany wyłącznie na tym urządzeniu. Do bazy produktów wysyłany jest tylko kod
        kreskowy.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md },
  intro: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm + 2, gap: spacing.md },
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  desc: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  privacy: { fontSize: 13, color: colors.textMuted, lineHeight: 19, textAlign: 'center' },
});
