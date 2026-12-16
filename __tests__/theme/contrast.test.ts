import { contrastRatio, hexToRgb, relativeLuminance } from '../../src/theme/contrast';
import { colors, statusStyles } from '../../src/theme/theme';

describe('obliczenia kontrastu WCAG', () => {
  it('kontrast czerni i bieli wynosi 21:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('kontrast koloru z samym sobą wynosi 1:1', () => {
    expect(contrastRatio('#1F6FEB', '#1F6FEB')).toBeCloseTo(1, 5);
  });

  it('luminancja bieli wynosi 1, czerni 0', () => {
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBe(0);
  });

  it('parsuje zapis szesnastkowy', () => {
    expect(hexToRgb('#1F6FEB')).toEqual([31, 111, 235]);
    expect(() => hexToRgb('red')).toThrow('Niepoprawny kolor');
  });
});

describe('zgodność palety aplikacji z WCAG 2.2 (kryterium 1.4.3, min. 4,5:1)', () => {
  it.each(Object.entries(statusStyles))('banner statusu „%s” ma wystarczający kontrast', (_status, style) => {
    expect(contrastRatio(style.fg, style.bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('tekst podstawowy i pomocniczy na tle aplikacji', () => {
    expect(contrastRatio(colors.text, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.textMuted, colors.background)).toBeGreaterThanOrEqual(4.5);
  });

  it('tekst przycisku głównego', () => {
    expect(contrastRatio(colors.primaryText, colors.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['text', 'surface'],
    ['textSecondary', 'background'],
    ['textSecondary', 'surface'],
    ['textMuted', 'surface'],
    ['primary', 'background'],
    ['dangerSoft', 'background'],
    ['warning', 'background'],
    ['onAccent', 'danger'],
    ['onAccent', 'warning'],
  ] as const)('tekst %s na tle %s', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
