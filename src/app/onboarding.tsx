import { useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AllergenGrid } from '../components/AllergenGrid';
import { CameraIcon, LockIcon, ScanIcon } from '../components/Icons';
import { useApp } from '../state/AppContext';
import { colors, fonts, radius, spacing } from '../theme/theme';

const STEPS = 3;

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <View style={styles.feature}>
      <View style={styles.featureIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureText}>{text}</Text>
      </View>
    </View>
  );
}

/**
 * Ekran powitalny w trzech krokach: (1) czym jest aplikacja, (2) wybór
 * alergenów, (3) prywatność i zgoda na aparat. Wyświetlany raz.
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, toggleAllergen, completeOnboarding } = useApp();
  const [, requestPermission] = useCameraPermissions();
  const [step, setStep] = useState(0);

  const finish = () => {
    completeOnboarding();
    router.replace('/');
  };

  const primary = (() => {
    if (step === 0) return { label: 'Zaczynamy', onPress: () => setStep(1) };
    if (step === 1) return { label: profile.length ? 'Dalej' : 'Pomiń na razie', onPress: () => setStep(2) };
    return {
      label: 'Włącz aparat i zacznij',
      onPress: async () => {
        try {
          await requestPermission();
        } finally {
          finish();
        }
      },
    };
  })();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.progress} accessibilityLabel={`Krok ${step + 1} z ${STEPS}`}>
        {Array.from({ length: STEPS }, (_, i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotOn]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} testID={`onboarding-step-${step + 1}`}>
        {step === 0 ? (
          <>
            <Text style={styles.brand}>ALERGOSKAN</Text>
            <Text style={styles.headline}>
              Skanuj.{'\n'}
              <Text style={{ color: colors.textMuted }}>Sprawdź.</Text>
              {'\n'}Jedz spokojnie.
            </Text>
            <Text style={styles.lead}>
              Zeskanuj kod kreskowy produktu, a aplikacja sprawdzi, czy zawiera alergeny, których unikasz.
            </Text>
            <View style={{ gap: 14 }}>
              <Feature
                icon={<ScanIcon color={colors.primary} />}
                title="Wynik w sekundę"
                text="Jasny komunikat: zawiera, może zawierać albo bez Twoich alergenów."
              />
              <Feature
                icon={<LockIcon color={colors.primary} />}
                title="Prywatnie"
                text="Bez konta i bez wysyłania danych o Twoim zdrowiu."
              />
            </View>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Text style={styles.title}>Czego unikasz?</Text>
            <Text style={styles.lead}>Zaznacz alergeny. Zmienisz je w każdej chwili w zakładce „Profil”.</Text>
            <AllergenGrid selected={profile} onToggle={toggleAllergen} />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <View style={styles.bigIcon}>
              <CameraIcon size={44} color={colors.primary} />
            </View>
            <Text style={styles.title}>Ostatni krok</Text>
            <Text style={styles.lead}>
              Aparat służy wyłącznie do odczytu kodów kreskowych. Obraz nie jest zapisywany ani wysyłany.
            </Text>
            <View style={styles.note}>
              <LockIcon size={20} color={colors.primary} />
              <Text style={styles.noteText}>
                Twój profil alergii zostaje na tym telefonie. Do bazy produktów trafia tylko kod kreskowy.
              </Text>
            </View>
          </>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          testID="onboarding-next"
          onPress={primary.onPress}
          style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.98 }] }]}
        >
          <Text style={styles.buttonText}>{primary.label}</Text>
        </Pressable>
        {step === 2 ? (
          <Pressable accessibilityRole="button" testID="onboarding-skip-camera" onPress={finish} style={styles.secondary}>
            <Text style={styles.secondaryText}>Później</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 22 },
  progress: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.surfaceRaised },
  dotOn: { backgroundColor: colors.primary },
  content: { gap: 18, paddingVertical: 8 },
  brand: { fontSize: 15, letterSpacing: 2, color: colors.primary, fontFamily: fonts.bold, marginTop: 8 },
  headline: { fontSize: 44, lineHeight: 45, letterSpacing: -2, color: colors.text, fontFamily: fonts.bold },
  title: { fontSize: 38, lineHeight: 40, letterSpacing: -1.5, color: colors.text, fontFamily: fonts.bold },
  lead: { fontSize: 16, lineHeight: 23, color: colors.textSecondary, fontFamily: fonts.regular },
  feature: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: colors.surface, padding: 14, borderRadius: radius.md + 2 },
  featureIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  featureTitle: { fontSize: 16, color: colors.text, fontFamily: fonts.semibold },
  featureText: { fontSize: 14, lineHeight: 20, color: colors.textSecondary, fontFamily: fonts.regular },
  bigIcon: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  note: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: radius.md + 2, borderWidth: 1, borderColor: colors.border },
  noteText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.textSecondary, fontFamily: fonts.regular },
  footer: { gap: 4, paddingTop: 8 },
  button: { height: 58, borderRadius: radius.md + 2, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 17, color: colors.primaryText, fontFamily: fonts.bold },
  secondary: { height: 48, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontSize: 15, color: colors.textSecondary, fontFamily: fonts.semibold },
});
