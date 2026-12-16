import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AllergenGrid } from '../../components/AllergenGrid';
import { LockIcon } from '../../components/Icons';
import { allergenCountLabel } from '../../domain/format';
import { useApp } from '../../state/AppContext';
import { colors, fonts, radius, spacing } from '../../theme/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, toggleAllergen, resetAll } = useApp();
  // Usunięcie danych wymaga dwóch stuknięć – zabezpieczenie przed przypadkowym naciśnięciem.
  const [confirming, setConfirming] = useState(false);

  const onReset = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    await resetAll();
    router.replace('/onboarding');
  };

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

      <Pressable
        accessibilityRole="button"
        testID="reset-all"
        onPress={onReset}
        style={({ pressed }) => [styles.reset, confirming && styles.resetConfirm, pressed && { opacity: 0.8 }]}
      >
        <Text style={[styles.resetText, confirming && styles.resetTextConfirm]}>
          {confirming ? 'Na pewno? Stuknij ponownie, aby usunąć' : 'Usuń wszystkie dane'}
        </Text>
      </Pressable>
      {confirming ? (
        <Pressable accessibilityRole="button" testID="reset-cancel" onPress={() => setConfirming(false)} style={styles.cancel}>
          <Text style={styles.cancelText}>Anuluj</Text>
        </Pressable>
      ) : (
        <Text style={styles.resetHint}>Usuwa profil, historię skanów i przywraca ekran powitalny.</Text>
      )}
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
  reset: {
    minHeight: 52,
    borderRadius: radius.md + 2,
    borderWidth: 1,
    borderColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  resetConfirm: { backgroundColor: colors.danger, borderColor: colors.danger },
  resetText: { fontSize: 15, color: colors.dangerSoft, fontFamily: fonts.semibold },
  resetTextConfirm: { color: colors.onAccent, fontFamily: fonts.bold },
  resetHint: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginTop: -8, fontFamily: fonts.regular },
  cancel: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, marginTop: -8 },
  cancelText: { fontSize: 15, color: colors.textSecondary, fontFamily: fonts.semibold },
  privacyText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.textSecondary, fontFamily: fonts.regular },
});
