import type { SafetyStatus } from '../domain/types';

export const colors = {
  background: '#F6F7F9',
  surface: '#FFFFFF',
  text: '#1B1F24',
  textMuted: '#5A6472',
  border: '#DDE2E8',
  primary: '#1F6FEB',
  primaryText: '#FFFFFF',
};

/**
 * Kolory statusów dobrane tak, aby kontrast tekstu względem tła wynosił
 * co najmniej 4,5:1 (WCAG 2.2, kryterium 1.4.3). Status nigdy nie jest
 * przekazywany wyłącznie kolorem – zawsze towarzyszy mu ikona i opis
 * (WCAG 2.2, kryterium 1.4.1).
 */
export const statusStyles: Record<SafetyStatus, { bg: string; fg: string; icon: string; title: string; subtitle: string }> = {
  danger: {
    bg: '#B3261E',
    fg: '#FFFFFF',
    icon: '✕',
    title: 'Zawiera Twoje alergeny',
    subtitle: 'Nie spożywaj tego produktu.',
  },
  warning: {
    bg: '#7A4F01',
    fg: '#FFFFFF',
    icon: '!',
    title: 'Może zawierać Twoje alergeny',
    subtitle: 'Producent ostrzega o możliwych śladach.',
  },
  safe: {
    bg: '#1E6B34',
    fg: '#FFFFFF',
    icon: '✓',
    title: 'Brak Twoich alergenów',
    subtitle: 'Na podstawie dostępnych danych o składzie.',
  },
  unknown: {
    bg: '#4A5361',
    fg: '#FFFFFF',
    icon: '?',
    title: 'Brak danych o składzie',
    subtitle: 'Sprawdź etykietę na opakowaniu.',
  },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 12, lg: 16 };
