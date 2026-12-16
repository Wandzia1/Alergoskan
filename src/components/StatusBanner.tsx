import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { SafetyStatus } from '../domain/types';
import { radius, spacing, statusStyles } from '../theme/theme';

export function StatusBanner({ status }: { status: SafetyStatus }) {
  const s = statusStyles[status];
  return (
    <View
      testID={`status-${status}`}
      accessibilityRole="alert"
      accessibilityLabel={`${s.title}. ${s.subtitle}`}
      style={[styles.banner, { backgroundColor: s.bg }]}
    >
      <View style={styles.iconCircle}>
        <Text style={[styles.icon, { color: s.bg }]}>{s.icon}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={[styles.title, { color: s.fg }]}>{s.title}</Text>
        <Text style={[styles.subtitle, { color: s.fg }]}>{s.subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    gap: spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 26, fontWeight: '800' },
  texts: { flex: 1 },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 15, marginTop: 2, opacity: 0.95 },
});
