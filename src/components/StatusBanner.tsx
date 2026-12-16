import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { SafetyStatus } from '../domain/types';
import { colors, fonts, spacing, statusStyles } from '../theme/theme';
import { AlertIcon, CheckIcon, ChevronLeftIcon, CrossIcon, QuestionIcon } from './Icons';

const STATUS_ICON = { danger: CrossIcon, warning: AlertIcon, safe: CheckIcon, unknown: QuestionIcon } as const;

interface Props {
  status: SafetyStatus;
  /** zdanie uzupełniające, np. „Zawiera: mleko.” */
  detail?: string;
  onBack?: () => void;
  /** czy animować pojawienie się (wyłączane w testach) */
  animate?: boolean;
}

/**
 * Nagłówek wyniku analizy: pełna szerokość ekranu w kolorze statusu,
 * duże hasło („NIE JEDZ.”), ikona i opis. Wjeżdża płynnie od góry.
 */
export function StatusBanner({ status, detail, onBack, animate = true }: Props) {
  const s = statusStyles[status];
  const Icon = STATUS_ICON[status];
  const progress = useRef(new Animated.Value(animate ? 0 : 1)).current;

  useEffect(() => {
    if (!animate) return;
    Animated.spring(progress, { toValue: 1, useNativeDriver: true, friction: 8, tension: 60 }).start();
  }, [animate, progress]);

  const animatedStyle = {
    opacity: progress,
    transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
  };

  return (
    <View style={[styles.hero, { backgroundColor: s.bg }]} testID={`status-${status}`}>
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Wróć"
            onPress={onBack}
            style={[styles.back, { backgroundColor: colors.background }]}
            testID="back"
          >
            <ChevronLeftIcon size={22} color={status === 'unknown' ? colors.text : s.bg} strokeWidth={2.8} />
          </Pressable>
        ) : null}
        <Text style={[styles.kicker, { color: s.fg }]}>WYNIK</Text>
        <View style={[styles.iconCircle, { borderColor: s.fg }]}>
          <Icon size={22} color={s.fg} strokeWidth={3} />
        </View>
      </View>
      <Animated.View
        style={animatedStyle}
        accessible
        accessibilityRole="alert"
        accessibilityLabel={`${s.title}. ${detail ?? s.subtitle}`}
      >
        <Text style={[styles.headline, { color: s.fg }]}>{s.headline}</Text>
        <Text style={[styles.title, { color: s.fg }]}>{s.title}</Text>
        <Text style={[styles.detail, { color: s.fg }]}>{detail ?? s.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingTop: spacing.lg, paddingBottom: 26, gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  kicker: { flex: 1, fontSize: 13, letterSpacing: 2, fontFamily: fonts.bold },
  iconCircle: { width: 40, height: 40, borderRadius: 20, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  headline: { fontSize: 50, lineHeight: 50, letterSpacing: -2, fontFamily: fonts.bold },
  title: { fontSize: 18, marginTop: 10, fontFamily: fonts.bold },
  detail: { fontSize: 16, marginTop: 2, fontFamily: fonts.medium },
});
