/**
 * Walidacja kodów kreskowych GTIN stosowanych na produktach spożywczych
 * (EAN-13, EAN-8, UPC-A, GTIN-14) zgodnie ze specyfikacją GS1.
 *
 * Cyfra kontrolna liczona jest algorytmem modulo 10 z wagami 3 i 1,
 * naprzemiennie, licząc od prawej strony (bez cyfry kontrolnej).
 */
export type BarcodeFormat = 'EAN-8' | 'UPC-A' | 'EAN-13' | 'GTIN-14';

const FORMAT_BY_LENGTH: Record<number, BarcodeFormat> = {
  8: 'EAN-8',
  12: 'UPC-A',
  13: 'EAN-13',
  14: 'GTIN-14',
};

/** Usuwa spacje i myślniki wpisane ręcznie przez użytkownika. */
export function normalizeBarcode(raw: string): string {
  return raw.replace(/[\s-]/g, '');
}

/** Oblicza cyfrę kontrolną dla ciągu cyfr bez cyfry kontrolnej. */
export function computeCheckDigit(digitsWithoutCheck: string): number {
  if (!/^\d+$/.test(digitsWithoutCheck)) {
    throw new Error('Kod może zawierać wyłącznie cyfry');
  }
  let sum = 0;
  const digits = digitsWithoutCheck.split('').reverse();
  digits.forEach((char, index) => {
    const weight = index % 2 === 0 ? 3 : 1;
    sum += Number(char) * weight;
  });
  return (10 - (sum % 10)) % 10;
}

export function detectFormat(code: string): BarcodeFormat | null {
  return FORMAT_BY_LENGTH[code.length] ?? null;
}

export interface BarcodeValidation {
  valid: boolean;
  code: string;
  format: BarcodeFormat | null;
  error?: string;
}

export function validateBarcode(raw: string): BarcodeValidation {
  const code = normalizeBarcode(raw);

  if (code.length === 0) {
    return { valid: false, code, format: null, error: 'Wpisz kod kreskowy' };
  }
  if (!/^\d+$/.test(code)) {
    return { valid: false, code, format: null, error: 'Kod może zawierać wyłącznie cyfry' };
  }
  const format = detectFormat(code);
  if (!format) {
    return {
      valid: false,
      code,
      format: null,
      error: 'Nieprawidłowa długość kodu (oczekiwano 8, 12, 13 lub 14 cyfr)',
    };
  }
  const expected = computeCheckDigit(code.slice(0, -1));
  const actual = Number(code[code.length - 1]);
  if (expected !== actual) {
    return { valid: false, code, format, error: 'Nieprawidłowa cyfra kontrolna' };
  }
  return { valid: true, code, format };
}
