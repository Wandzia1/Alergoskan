import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { getAllergen } from '../domain/allergens';
import { findKeyword, splitTraces } from '../domain/analyzeProduct';
import type { AnalysisResult, Product } from '../domain/types';
import { colors, fonts, radius, spacing } from '../theme/theme';
import { AllergenMatchList } from './AllergenMatchList';
import { StatusBanner } from './StatusBanner';

interface Props {
  product: Product;
  analysis: AnalysisResult;
  profileEmpty: boolean;
  onBack?: () => void;
  animate?: boolean;
}

/** Krótkie zdanie pod hasłem, np. „Zawiera: mleko. Może zawierać: gluten.” */
export function summarizeMatches(analysis: AnalysisResult): string | undefined {
  const names = (sources: string[]) =>
    analysis.matches.filter((m) => sources.includes(m.source)).map((m) => getAllergen(m.allergenId).name.toLowerCase());
  const contains = names(['contains', 'ingredients']);
  const traces = names(['traces']);
  const parts: string[] = [];
  if (contains.length) parts.push(`Zawiera: ${contains.join(', ')}.`);
  if (traces.length) parts.push(`Może zawierać: ${traces.join(', ')}.`);
  return parts.length ? parts.join(' ') : undefined;
}

/** Wyróżnia w tekście składu słowa, które dały dopasowanie (np. „mleko”). */
function IngredientsText({ text, highlights }: { text: string; highlights: string[] }) {
  if (highlights.length === 0) return <Text style={styles.ingredients}>{text}</Text>;
  const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'gi'));
  return (
    <Text style={styles.ingredients}>
      {parts.map((part, i) =>
        highlights.some((h) => h.toLowerCase() === part.toLowerCase()) ? (
          <Text key={i} style={styles.highlight}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

export function ProductResult({ product, analysis, profileEmpty, onBack, animate = true }: Props) {
  // Wyróżniane są słowa składu odpowiadające alergenom obecnym w produkcie.
  const mainText = splitTraces(product.ingredientsText ?? '').main;
  const highlights = analysis.matches.flatMap((m) => {
    if (m.source === 'traces') return [];
    const word = m.evidence ?? findKeyword(mainText, getAllergen(m.allergenId).keywords);
    return word ? [word] : [];
  });

  return (
    <View testID="product-result">
      {profileEmpty ? (
        <View style={styles.emptyHero} testID="empty-profile-notice">
          <Text style={styles.emptyHeadline}>USTAW{'\n'}PROFIL.</Text>
          <Text style={styles.emptyText}>
            Twój profil alergii jest pusty. Zaznacz alergeny w zakładce „Profil”, aby otrzymywać ostrzeżenia.
          </Text>
        </View>
      ) : (
        <StatusBanner status={analysis.status} detail={summarizeMatches(analysis)} onBack={onBack} animate={animate} />
      )}

      <View style={styles.body}>
        <View style={styles.header}>
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.image}
              accessibilityIgnoresInvertColors
              accessibilityLabel={`Zdjęcie produktu ${product.name}`}
            />
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.name} testID="product-name">
              {product.name}
            </Text>
            <Text style={styles.meta}>
              {product.brand ? `${product.brand} · ` : ''}EAN {product.code}
            </Text>
          </View>
        </View>

        <AllergenMatchList matches={analysis.matches} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>SKŁAD</Text>
          {product.ingredientsText ? (
            <View testID="ingredients">
              <IngredientsText text={product.ingredientsText} highlights={highlights} />
            </View>
          ) : (
            <Text style={styles.ingredients} testID="ingredients">
              Brak informacji o składzie w bazie danych.
            </Text>
          )}
        </View>

        <Text style={styles.disclaimer}>
          Wynik ma charakter pomocniczy i opiera się na danych społeczności Open Food Facts (licencja ODbL). Zawsze
          sprawdź etykietę na opakowaniu.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 22, gap: spacing.md },
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  image: { width: 64, height: 64, borderRadius: radius.md, backgroundColor: colors.surface },
  name: { fontSize: 21, lineHeight: 26, color: colors.text, fontFamily: fonts.bold },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 4, fontFamily: fonts.regular },
  emptyHero: { backgroundColor: colors.surfaceRaised, padding: 22, paddingTop: 28, gap: 10 },
  emptyHeadline: { fontSize: 46, lineHeight: 46, letterSpacing: -2, color: colors.primary, fontFamily: fonts.bold },
  emptyText: { fontSize: 15, lineHeight: 21, color: colors.textSecondary, fontFamily: fonts.medium },
  card: { borderRadius: radius.md + 2, borderWidth: 1, borderColor: colors.border, padding: 14 },
  cardTitle: { fontSize: 12, letterSpacing: 1.5, color: colors.textMuted, marginBottom: 6, fontFamily: fonts.semibold },
  ingredients: { fontSize: 14, lineHeight: 21, color: colors.textSecondary, fontFamily: fonts.regular },
  highlight: { color: colors.dangerSoft, fontFamily: fonts.bold },
  disclaimer: { fontSize: 12, lineHeight: 17, color: colors.textMuted, fontFamily: fonts.regular },
});
