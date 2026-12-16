import { computeCheckDigit, detectFormat, normalizeBarcode, validateBarcode } from '../../src/domain/barcode';

describe('computeCheckDigit', () => {
  it.each([
    ['590123412345', 7], // przykład EAN-13 z polskim prefiksem GS1
    ['400638133393', 1], // EAN-13
    ['9638507', 4], // EAN-8
    ['03600029145', 2], // UPC-A
    ['590000000001', 5],
  ])('dla %s zwraca %i', (digits, expected) => {
    expect(computeCheckDigit(digits)).toBe(expected);
  });

  it('zgłasza błąd dla znaków innych niż cyfry', () => {
    expect(() => computeCheckDigit('59A')).toThrow('wyłącznie cyfry');
  });
});

describe('normalizeBarcode', () => {
  it('usuwa spacje i myślniki', () => {
    expect(normalizeBarcode(' 590 1234-123457 ')).toBe('5901234123457');
  });
});

describe('detectFormat', () => {
  it.each([
    ['12345670', 'EAN-8'],
    ['036000291452', 'UPC-A'],
    ['5901234123457', 'EAN-13'],
    ['15901234123454', 'GTIN-14'],
    ['123', null],
  ])('%s → %s', (code, format) => {
    expect(detectFormat(code)).toBe(format);
  });
});

describe('validateBarcode', () => {
  it('akceptuje poprawny kod EAN-13', () => {
    expect(validateBarcode('5901234123457')).toEqual({ valid: true, code: '5901234123457', format: 'EAN-13' });
  });

  it('akceptuje poprawny kod EAN-8', () => {
    expect(validateBarcode('96385074').valid).toBe(true);
  });

  it('akceptuje kod wpisany ze spacjami', () => {
    expect(validateBarcode('590 1234 123457').valid).toBe(true);
  });

  it.each([
    ['', 'Wpisz kod kreskowy'],
    ['59012341234AB', 'Kod może zawierać wyłącznie cyfry'],
    ['12345', 'Nieprawidłowa długość kodu (oczekiwano 8, 12, 13 lub 14 cyfr)'],
    ['5901234123458', 'Nieprawidłowa cyfra kontrolna'],
  ])('odrzuca „%s” z komunikatem „%s”', (input, message) => {
    const result = validateBarcode(input);
    expect(result.valid).toBe(false);
    expect(result.error).toBe(message);
  });
});
