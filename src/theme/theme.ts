import type { SafetyStatus } from '../domain/types';

/**
 * Motyw „Odważny kontrast”: ciemne tło, limonkowy akcent, duża typografia.
 * Wszystkie pary tekst/tło spełniają kryterium WCAG 2.2 1.4.3 (min. 4,5:1),
 * co weryfikują testy w __tests__/theme/contrast.test.ts.
 */
export const colors = {
  background: '#0F1115',
  surface: '#1A1D24',
  surfaceRaised: '#23262E',
  border: '#2C3039',
  borderStrong: '#3A3F4A',
  text: '#F2F3F5',
  textSecondary: '#B8BDC7',
  textMuted: '#8A909C',
  primary: '#C6F432',
  primaryText: '#0F1115',
  danger: '#FF5A4E',
  dangerSoft: '#FF8A80',
  warning: '#FFB547',
  onAccent: '#0F1115',
};

export const fonts = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
};

export interface StatusStyle {
  /** kolor tła nagłówka wyniku */
  bg: string;
  /** kolor tekstu na tle bg */
  fg: string;
  /** krótkie, duże hasło wyświetlane w nagłówku */
  headline: string;
  /** pełny opis statusu (także dla czytnika ekranu) */
  title: string;
  subtitle: string;
  /** krótka etykieta do list i historii */
  label: string;
}

/**
 * Status nigdy nie jest przekazywany wyłącznie kolorem: zawsze towarzyszy mu
 * hasło, opis i ikona (WCAG 2.2, kryterium 1.4.1).
 */
export const statusStyles: Record<SafetyStatus, StatusStyle> = {
  danger: {
    bg: '#FF5A4E',
    fg: '#0F1115',
    headline: 'NIE JEDZ.',
    title: 'Zawiera Twoje alergeny',
    subtitle: 'Nie spożywaj tego produktu.',
    label: 'ZAWIERA',
  },
  warning: {
    bg: '#FFB547',
    fg: '#0F1115',
    headline: 'UWAŻAJ.',
    title: 'Może zawierać Twoje alergeny',
    subtitle: 'Producent ostrzega o możliwych śladach.',
    label: 'MOŻE ZAWIERAĆ',
  },
  safe: {
    bg: '#C6F432',
    fg: '#0F1115',
    headline: 'BEZ TWOICH\nALERGENÓW.',
    title: 'Brak Twoich alergenów',
    subtitle: 'Na podstawie dostępnych danych o składzie.',
    label: 'OK',
  },
  unknown: {
    bg: '#3A3F4A',
    fg: '#F2F3F5',
    headline: 'BRAK\nDANYCH.',
    title: 'Brak danych o składzie',
    subtitle: 'Sprawdź etykietę na opakowaniu.',
    label: 'BRAK DANYCH',
  },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 14, lg: 20, xl: 24 };
