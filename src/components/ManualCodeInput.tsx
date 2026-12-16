import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { validateBarcode } from '../domain/barcode';
import { colors, fonts, radius, spacing } from '../theme/theme';
import { ArrowRightIcon } from './Icons';

/** Pole do ręcznego wpisania kodu – alternatywa dla aparatu (np. uszkodzona etykieta). */
export function ManualCodeInput({ onSubmit }: { onSubmit: (code: string) => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [focused, setFocused] = useState(false);

  const submit = () => {
    const result = validateBarcode(value);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    setError(undefined);
    onSubmit(result.code);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label} nativeID="manual-code-label">
        KOD RĘCZNIE
      </Text>
      <View style={styles.row}>
        <TextInput
          testID="manual-code-input"
          accessibilityLabelledBy="manual-code-label"
          accessibilityLabel="Kod kreskowy produktu"
          value={value}
          onChangeText={(text) => {
            setValue(text);
            if (error) setError(undefined);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={submit}
          keyboardType="number-pad"
          keyboardAppearance="dark"
          placeholder="np. 5901234123457"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
          maxLength={18}
          returnKeyType="search"
          selectionColor={colors.primary}
        />
        <Pressable
          testID="manual-code-submit"
          accessibilityRole="button"
          accessibilityLabel="Sprawdź produkt"
          onPress={submit}
          style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.94 }] }]}
        >
          <ArrowRightIcon size={24} color={colors.primaryText} strokeWidth={2.6} />
        </Pressable>
      </View>
      {error ? (
        <Text testID="manual-code-error" accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  label: { fontSize: 12, letterSpacing: 1.5, color: colors.textSecondary, fontFamily: fonts.semibold },
  row: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1,
    minWidth: 0,
    height: 56,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 18,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.medium,
    letterSpacing: 1,
  },
  inputFocused: { borderColor: colors.primary },
  inputError: { borderColor: colors.danger, borderWidth: 2 },
  button: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: { color: colors.dangerSoft, fontSize: 14, fontFamily: fonts.medium },
});
