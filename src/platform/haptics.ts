import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { SafetyStatus } from '../domain/types';

/** Rodzaj wibracji dla statusu; null = brak wibracji. */
export function hapticForStatus(status: SafetyStatus): Haptics.NotificationFeedbackType | null {
  switch (status) {
    case 'danger':
      return Haptics.NotificationFeedbackType.Error;
    case 'warning':
      return Haptics.NotificationFeedbackType.Warning;
    case 'safe':
      return Haptics.NotificationFeedbackType.Success;
    default:
      return null;
  }
}

/**
 * Wibracja telefonu dopasowana do wyniku – użytkownik „czuje” ostrzeżenie,
 * zanim spojrzy na ekran. Na platformie web funkcja nic nie robi.
 */
export async function playStatusHaptic(status: SafetyStatus): Promise<void> {
  const type = hapticForStatus(status);
  if (!type || Platform.OS === 'web') return;
  try {
    await Haptics.notificationAsync(type);
  } catch {
    // Brak modułu wibracji (np. symulator) nie może przerwać działania aplikacji.
  }
}
