import { allergenCountLabel, formatDateTime } from '../../src/domain/format';

describe('allergenCountLabel – polska odmiana liczebnika', () => {
  it.each([
    [1, '1 alergen w profilu'],
    [2, '2 alergeny w profilu'],
    [4, '4 alergeny w profilu'],
    [5, '5 alergenów w profilu'],
    [11, '11 alergenów w profilu'],
    [12, '12 alergenów w profilu'],
    [14, '14 alergenów w profilu'],
    [22, '22 alergeny w profilu'],
    [0, '0 alergenów w profilu'],
  ])('%i → „%s”', (n, expected) => {
    expect(allergenCountLabel(n)).toBe(expected);
  });
});

describe('formatDateTime', () => {
  it('formatuje datę jako dd.mm.rrrr, gg:mm z zerami wiodącymi', () => {
    const iso = new Date(2026, 0, 5, 9, 7).toISOString();
    expect(formatDateTime(iso)).toBe('05.01.2026, 09:07');
  });
});
