import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../theme/theme';

const FRAME_W = 260;
const FRAME_H = 130;

/**
 * Ramka celownika skanera z animowaną linią „skanującą”.
 * Animacja działa na wątku natywnym (useNativeDriver), więc nie obciąża JS.
 */
export function ScannerFrame({ animate = true }: { animate?: boolean }) {
  const line = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(line, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(line, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, line]);

  const translateY = line.interpolate({ inputRange: [0, 1], outputRange: [10, FRAME_H - 14] });

  return (
    <View style={styles.frame} pointerEvents="none" testID="scanner-frame">
      <View style={[styles.corner, styles.tl]} />
      <View style={[styles.corner, styles.tr]} />
      <View style={[styles.corner, styles.bl]} />
      <View style={[styles.corner, styles.br]} />
      <Animated.View style={[styles.line, { transform: [{ translateY }] }]} />
    </View>
  );
}

const C = 30;
const B = 4;
const styles = StyleSheet.create({
  frame: { width: FRAME_W, height: FRAME_H },
  corner: { position: 'absolute', width: C, height: C, borderColor: colors.primary },
  tl: { left: 0, top: 0, borderLeftWidth: B, borderTopWidth: B, borderTopLeftRadius: 14 },
  tr: { right: 0, top: 0, borderRightWidth: B, borderTopWidth: B, borderTopRightRadius: 14 },
  bl: { left: 0, bottom: 0, borderLeftWidth: B, borderBottomWidth: B, borderBottomLeftRadius: 14 },
  br: { right: 0, bottom: 0, borderRightWidth: B, borderBottomWidth: B, borderBottomRightRadius: 14 },
  line: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 0,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
