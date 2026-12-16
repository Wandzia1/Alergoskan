import { ALLERGENS, getAllergen, isAllergenId } from '../../src/domain/allergens';

describe('katalog alergenów', () => {
  it('zawiera dokładnie 14 alergenów z załącznika II rozporządzenia 1169/2011', () => {
    expect(ALLERGENS).toHaveLength(14);
  });

  it('ma unikalne identyfikatory', () => {
    expect(new Set(ALLERGENS.map((a) => a.id)).size).toBe(ALLERGENS.length);
  });

  it('każdy alergen ma znacznik Open Food Facts i słowa kluczowe zapisane małymi literami', () => {
    for (const a of ALLERGENS) {
      expect(a.offTags.length).toBeGreaterThan(0);
      expect(a.offTags.every((t) => t.startsWith('en:'))).toBe(true);
      expect(a.keywords.every((k) => k === k.toLocaleLowerCase('pl-PL'))).toBe(true);
    }
  });

  it('getAllergen zwraca alergen po identyfikatorze', () => {
    expect(getAllergen('milk').name).toBe('Mleko');
  });

  it('getAllergen zgłasza błąd dla nieznanego identyfikatora', () => {
    expect(() => getAllergen('chocolate' as never)).toThrow('Nieznany alergen');
  });

  it('isAllergenId rozpoznaje poprawne identyfikatory', () => {
    expect(isAllergenId('sesame')).toBe(true);
    expect(isAllergenId('chocolate')).toBe(false);
  });
});
