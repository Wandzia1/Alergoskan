import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeftIcon } from '../../components/Icons';
import { ProductResult } from '../../components/ProductResult';
import { analyzeProduct } from '../../domain/analyzeProduct';
import { useProduct } from '../../hooks/useProduct';
import { playStatusHaptic } from '../../platform/haptics';
import { useApp } from '../../state/AppContext';
import { colors, fonts, radius, spacing } from '../../theme/theme';

export default function ProductScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { code } = useLocalSearchParams<{ code: string }>();
  const { profile, addHistoryEntry } = useApp();
  const { state, retry } = useProduct(code);
  const saved = useRef(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const analysis = useMemo(
    () => (state.kind === 'success' ? analyzeProduct(state.product, profile) : null),
    [state, profile],
  );

  // Zapis do historii i wibracja tylko raz, po pierwszym udanym pobraniu.
  useEffect(() => {
    if (state.kind === 'success' && analysis && !saved.current) {
      saved.current = true;
      const status = profile.length === 0 ? 'unknown' : analysis.status;
      addHistoryEntry({
        code: state.product.code,
        name: state.product.name,
        brand: state.product.brand,
        status,
        scannedAt: new Date().toISOString(),
      });
      void playStatusHaptic(status);
    }
  }, [state, analysis, addHistoryEntry, profile.length]);

  if (state.kind === 'success') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}>
        <ProductResult
          product={state.product}
          analysis={analysis!}
          profileEmpty={profile.length === 0}
          onBack={goBack}
        />
      </ScrollView>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Wróć" onPress={goBack} style={styles.back} testID="back">
        <ChevronLeftIcon size={22} color={colors.text} strokeWidth={2.8} />
      </Pressable>
      {state.kind === 'loading' ? (
        <View style={styles.center} testID="loading">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.muted}>Sprawdzam produkt…</Text>
        </View>
      ) : (
        <View style={styles.center} testID="error">
          <Text style={styles.errorHeadline}>{state.notFound ? 'NIE MA\nGO W BAZIE.' : 'BRAK\nPOŁĄCZENIA.'}</Text>
          <Text style={styles.errorTitle}>{state.notFound ? 'Nie znaleziono produktu' : 'Coś poszło nie tak'}</Text>
          <Text style={styles.muted}>{state.message}</Text>
          {state.notFound ? (
            <Text style={styles.muted}>Kod: {code}. Sprawdź skład bezpośrednio na etykiecie.</Text>
          ) : (
            <Pressable accessibilityRole="button" testID="retry" onPress={retry} style={styles.button}>
              <Text style={styles.buttonText}>Spróbuj ponownie</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  back: {
    marginLeft: 22,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: 22, gap: spacing.md },
  errorHeadline: { fontSize: 44, lineHeight: 44, letterSpacing: -1.8, color: colors.text, fontFamily: fonts.bold },
  errorTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.bold },
  muted: { color: colors.textSecondary, fontSize: 15, lineHeight: 21, fontFamily: fonts.regular },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonText: { color: colors.primaryText, fontSize: 16, fontFamily: fonts.bold },
});
