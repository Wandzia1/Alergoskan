import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { AnalysisResult, Product } from '../domain/types';
import { colors, radius, spacing } from '../theme/theme';
import { AllergenMatchList } from './AllergenMatchList';
import { StatusBanner } from './StatusBanner';

interface Props {
  product: Product;
  analysis: AnalysisResult;
  profileEmpty: boolean;
}

export function ProductResult({ product, analysis, profileEmpty }: Props) {
  return (
    <View style={styles.container} testID="product-result">
      <View style={styles.header}>
        {product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            accessibilityIgnoresInvertColors
            accessibilityLabel={`Zdjęcie produktu ${product.name}`}
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>brak zdjęcia</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.name} testID="product-name">
            {product.name}
          </Text>
          {product.brand ? <Text style={styles.brand}>{product.brand}</Text> : null}
          <Text style={styles.code}>EAN {product.code}</Text>
        </View>
      </View>

      {profileEmpty ? (
        <View style={styles.notice} testID="empty-profile-notice">
          <Text style={styles.noticeText}>
            Twój profil alergii jest pusty. Zaznacz alergeny w zakładce „Mój profil”, aby otrzymywać ostrzeżenia.
          </Text>
        </View>
      ) : (
        <StatusBanner status={analysis.status} />
      )}

      <AllergenMatchList matches={analysis.matches} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Skład</Text>
        <Text style={styles.ingredients} testID="ingredients">
          {product.ingredientsText ?? 'Brak informacji o składzie w bazie danych.'}
        </Text>
      </View>

      <Text style={styles.disclaimer}>
        Wynik ma charakter pomocniczy i opiera się na danych społeczności Open Food Facts (licencja ODbL). Zawsze
        sprawdź etykietę na opakowaniu.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  image: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.surface },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  placeholderText: { fontSize: 12, color: colors.textMuted },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  brand: { fontSize: 15, color: colors.textMuted, marginTop: 2 },
  code: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  notice: { backgroundColor: '#E8F0FE', borderRadius: radius.md, padding: spacing.md },
  noticeText: { fontSize: 15, color: colors.text },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  ingredients: { fontSize: 15, lineHeight: 22, color: colors.text },
  disclaimer: { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
});
