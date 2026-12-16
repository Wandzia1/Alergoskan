import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ManualCodeInput } from '../../components/ManualCodeInput';
import { validateBarcode } from '../../domain/barcode';
import { useApp } from '../../state/AppContext';
import { colors, radius, spacing } from '../../theme/theme';

export default function ScanScreen() {
  const router = useRouter();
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
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {profile.length === 0 ? (
        <Pressable
          testID="empty-profile-hint"
          accessibilityRole="link"
          onPress={() => router.push('/profile')}
          style={styles.hint}
        >
          <Text style={styles.hintTitle}>Zacznij od profilu</Text>
          <Text style={styles.hintText}>Zaznacz alergeny, których unikasz – dotknij, aby przejść do profilu.</Text>
        </Pressable>
      ) : (
        <Text style={styles.profileInfo} testID="profile-summary">
          Sprawdzam pod kątem {profile.length} {profile.length === 1 ? 'alergenu' : 'alergenów'} z Twojego profilu
        </Text>
      )}

      <View style={styles.cameraBox}>
        {permission?.granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
            onBarcodeScanned={onBarcodeScanned}
          />
        ) : (
          <View style={styles.permission}>
            <Text style={styles.permissionText}>
              Aby skanować kody kreskowe, aplikacja potrzebuje dostępu do aparatu. Obraz nie jest zapisywany ani
              wysyłany.
            </Text>
            <Pressable
              testID="grant-camera"
              accessibilityRole="button"
              onPress={requestPermission}
              style={styles.permissionButton}
            >
              <Text style={styles.permissionButtonText}>Włącz aparat</Text>
            </Pressable>
          </View>
        )}
        {permission?.granted ? <View pointerEvents="none" style={styles.frame} /> : null}
      </View>
      <Text style={styles.caption}>Skieruj aparat na kod kreskowy na opakowaniu</Text>

      <ManualCodeInput onSubmit={openProduct} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md },
  hint: { backgroundColor: '#E8F0FE', padding: spacing.md, borderRadius: radius.md },
  hintTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  hintText: { fontSize: 15, color: colors.text, marginTop: 2 },
  profileInfo: { fontSize: 15, color: colors.textMuted },
  cameraBox: {
    height: 260,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#11151A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: '80%',
    height: 130,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    borderRadius: radius.md,
  },
  caption: { textAlign: 'center', color: colors.textMuted, fontSize: 14 },
  permission: { padding: spacing.lg, alignItems: 'center', gap: spacing.md },
  permissionText: { color: '#FFFFFF', fontSize: 15, textAlign: 'center', lineHeight: 21 },
  permissionButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  permissionButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
