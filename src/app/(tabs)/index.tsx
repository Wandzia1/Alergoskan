import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraIcon } from '../../components/Icons';
import { ManualCodeInput } from '../../components/ManualCodeInput';
import { ScannerFrame } from '../../components/ScannerFrame';
import { validateBarcode } from '../../domain/barcode';
import { allergenCountLabel } from '../../domain/format';
import { useApp } from '../../state/AppContext';
import { colors, fonts, radius, spacing } from '../../theme/theme';

export default function ScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  // Blokada zapobiega wielokrotnemu otwarciu wyniku dla jednego skanu.
  const scanLock = useRef(false);

  useFocusEffect(
    useCallback(() => {
      scanLock.current = false;
    }, []),
  );

  const openProduct = useCallback(
    (code: string) => {
      router.push({ pathname: '/product/[code]', params: { code } });
    },
    [router],
  );

  const onBarcodeScanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (scanLock.current) return;
      const result = validateBarcode(data);
      if (!result.valid) return; // ignorujemy błędne odczyty, aparat skanuje dalej
      scanLock.current = true;
      openProduct(result.code);
    },
    [openProduct],
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topRow}>
        <Text style={styles.brand}>ALERGOSKAN</Text>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push('/profile')}
          style={[styles.pill, profile.length === 0 && styles.pillWarn]}
          testID={profile.length === 0 ? 'empty-profile-hint' : 'profile-summary'}
        >
          <Text style={[styles.pillText, profile.length === 0 && styles.pillTextWarn]}>
            {profile.length === 0 ? 'Ustaw profil →' : allergenCountLabel(profile.length)}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.headline} accessibilityRole="header">
        Skanuj.{'\n'}
        <Text style={styles.headlineMuted}>Sprawdź.</Text>
        {'\n'}Jedz spokojnie.
      </Text>

      <View style={styles.cameraBox}>
        {permission?.granted ? (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
              onBarcodeScanned={onBarcodeScanned}
            />
            <ScannerFrame />
          </>
        ) : (
          <View style={styles.permission}>
            <CameraIcon size={34} color={colors.primary} />
            <Text style={styles.permissionText}>
              Włącz aparat, aby skanować kody kreskowe. Obraz nie jest zapisywany ani wysyłany.
            </Text>
            <Pressable
              testID="grant-camera"
              accessibilityRole="button"
              onPress={requestPermission}
              style={({ pressed }) => [styles.permissionButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.permissionButtonText}>Włącz aparat</Text>
            </Pressable>
          </View>
        )}
      </View>
      <Text style={styles.caption}>Skieruj aparat na kod kreskowy na opakowaniu</Text>

      <ManualCodeInput onSubmit={openProduct} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 22, paddingBottom: spacing.xl, gap: 18 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontSize: 15, letterSpacing: 2, color: colors.primary, fontFamily: fonts.bold },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    minHeight: 34,
    justifyContent: 'center',
  },
  pillWarn: { borderColor: colors.warning, backgroundColor: 'rgba(255,181,71,0.12)' },
  pillText: { fontSize: 13, color: colors.textSecondary, fontFamily: fonts.medium },
  pillTextWarn: { color: colors.warning, fontFamily: fonts.semibold },
  headline: { fontSize: 40, lineHeight: 41, letterSpacing: -1.5, color: colors.text, fontFamily: fonts.bold },
  headlineMuted: { color: colors.textMuted },
  cameraBox: {
    height: 250,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { textAlign: 'center', color: colors.textSecondary, fontSize: 14, marginTop: -6, fontFamily: fonts.regular },
  permission: { padding: spacing.lg, alignItems: 'center', gap: 14 },
  permissionText: { color: colors.textSecondary, fontSize: 15, lineHeight: 21, textAlign: 'center', fontFamily: fonts.regular },
  permissionButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  permissionButtonText: { color: colors.primaryText, fontSize: 16, fontFamily: fonts.bold },
});
