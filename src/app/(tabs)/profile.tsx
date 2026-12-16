import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AllergenGrid } from '../../components/AllergenGrid';
import { LockIcon } from '../../components/Icons';
import { allergenCountLabel } from '../../domain/format';
import { useApp } from '../../state/AppContext';
import { colors, fonts, radius, spacing } from '../../theme/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, toggleAllergen } = useApp();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
    >
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Profil
        </Text>
        <Text style={styles.count} testID="profile-count">
          {profile.length === 0 ? 'Nic nie zaznaczono' : allergenCountLabel(profile.length)}
        </Text>
      </View>
      <Text style={styles.intro}>
        Zaznacz alergeny, których unikasz. To 14 alergenów, które zgodnie z rozporządzeniem (UE) nr 1169/2011 muszą
        być wyróżnione na etykiecie.
      </Text>

      <AllergenGrid selected={profile} onToggle={toggleAllergen} />

      <View style={styles.privacy}>
        <LockIcon size={20} color={colors.primary} />
        <Text style={styles.privacyText}>
          Profil zostaje wyłącznie na tym telefonie. Do bazy produktów wysyłany jest tylko kod kreskowy.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 22, paddingBottom: spacing.xl, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 40, letterSpacing: -1.5, color: colors.text, fontFamily: fonts.bold },
  count: { fontSize: 14, color: colors.primary, fontFamily: fonts.semibold },
  intro: { fontSize: 15, lineHeight: 22, color: colors.textSecondary, fontFamily: fonts.regular },
  privacy: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    padding: 14,
    borderRadius: radius.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  privacyText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.textSecondary, fontFamily: fonts.regular },
});
