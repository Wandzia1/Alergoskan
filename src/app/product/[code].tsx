import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductResult } from '../../components/ProductResult';
import { analyzeProduct } from '../../domain/analyzeProduct';
import { useProduct } from '../../hooks/useProduct';
import { useApp } from '../../state/AppContext';
import { colors, radius, spacing } from '../../theme/theme';

export default function ProductScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { profile, addHistoryEntry } = useApp();
  const { state, retry } = useProduct(code);
  const saved = useRef(false);

  const analysis = useMemo(
    () => (state.kind === 'success' ? analyzeProduct(state.product, profile) : null),
    [state, profile],
  );

  // Zapis do historii tylko raz, po pierwszym udanym pobraniu.
  useEffect(() => {
    if (state.kind === 'success' && analysis && !saved.current) {
      saved.current = true;
      addHistoryEntry({
        code: state.product.code,
        name: state.product.name,
        brand: state.product.brand,
        status: profile.length === 0 ? 'unknown' : analysis.status,
        scannedAt: new Date().toISOString(),
      });
    }
  }, [state, analysis, addHistoryEntry, profile.length]);

  if (state.kind === 'loading') {
    return (
      <View style={styles.center} testID="loading">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>Pobieram dane produktu…</Text>
      </View>
    );
  }

  if (state.kind === 'error') {
    return (
      <View style={styles.center} testID="error">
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
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ProductResult product={state.product} analysis={analysis!} profileEmpty={profile.length === 0} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  muted: { color: colors.textMuted, fontSize: 15, textAlign: 'center' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
