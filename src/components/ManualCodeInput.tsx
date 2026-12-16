import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { validateBarcode } from '../domain/barcode';
import { colors, radius, spacing } from '../theme/theme';

/** Pole do ręcznego wpisania kodu – alternatywa dla aparatu (np. uszkodzona etykieta). */
export function ManualCodeInput({ onSubmit }: { onSubmit: (code: string) => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | undefined>();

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
        Albo wpisz kod ręcznie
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
          onSubmitEditing={submit}
          keyboardType="number-pad"
          placeholder="np. 5901234123457"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, error ? styles.inputError : null]}
          maxLength={18}
          returnKeyType="search"
        />
        <Pressable
          testID="manual-code-submit"
          accessibilityRole="button"
          accessibilityLabel="Sprawdź produkt"
          onPress={submit}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.buttonText}>Sprawdź</Text>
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
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 17,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  inputError: { borderColor: '#B3261E', borderWidth: 2 },
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.primaryText, fontSize: 17, fontWeight: '700' },
  error: { color: '#B3261E', fontSize: 14 },
});
