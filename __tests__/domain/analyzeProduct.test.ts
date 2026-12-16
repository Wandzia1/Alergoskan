import { analyzeProduct, findKeyword, normalizeText, resolveStatus, splitTraces } from '../../src/domain/analyzeProduct';
import type { Product } from '../../src/domain/types';

function product(overrides: Partial<Product> = {}): Product {
  return { code: '5900000000015', name: 'Produkt testowy', allergenTags: [], traceTags: [], ...overrides };
}

describe('normalizeText', () => {
  it('zamienia na małe litery z polskimi znakami i scala białe znaki', () => {
    expect(normalizeText('  MLEKO   Pełne\nŻÓŁTKO ')).toBe('mleko pełne żółtko');
  });
});

describe('splitTraces', () => {
  it('oddziela frazę „może zawierać” od właściwego składu', () => {
    const { main, traces } = splitTraces('Cukier, kakao. Może zawierać orzechy i sezam.');
    expect(main).toBe('cukier, kakao.');
    expect(traces).toContain('orzechy i sezam');
  });

  it('rozpoznaje angielską frazę „may contain”', () => {
    expect(splitTraces('Sugar. May contain milk.').traces).toContain('milk');
  });

  it('zwraca pusty fragment śladów, gdy brak ostrzeżenia', () => {
    expect(splitTraces('Ryż, sól.').traces).toBe('');
  });
});

describe('analyzeProduct – reguły klasyfikacji', () => {
  it('R1: znacznik allergens_tags z profilu → danger, źródło „contains”', () => {
    const result = analyzeProduct(product({ allergenTags: ['en:milk'] }), ['milk']);
    expect(result.status).toBe('danger');
    expect(result.matches).toEqual([{ allergenId: 'milk', source: 'contains' }]);
  });

  it('R2: alergen tylko w traces_tags → warning, źródło „traces”', () => {
    const result = analyzeProduct(product({ allergenTags: ['en:soybeans'], traceTags: ['en:peanuts'] }), ['peanuts']);
    expect(result.status).toBe('warning');
    expect(result.matches[0]).toMatchObject({ allergenId: 'peanuts', source: 'traces' });
  });

  it('R3: brak znaczników, ale słowo kluczowe w składzie → danger, źródło „ingredients”', () => {
    const result = analyzeProduct(product({ ingredientsText: 'Mąka PSZENNA, woda, drożdże.' }), ['gluten']);
    expect(result.status).toBe('danger');
    expect(result.matches[0]).toEqual({ allergenId: 'gluten', source: 'ingredients', evidence: 'pszenna' });
  });

  it('R4: fraza „może zawierać” w tekście składu → warning', () => {
    const result = analyzeProduct(product({ ingredientsText: 'Cukier, kakao. Może zawierać sezam.' }), ['sesame']);
    expect(result.status).toBe('warning');
    expect(result.matches[0]).toMatchObject({ allergenId: 'sesame', source: 'traces', evidence: 'sezam' });
  });

  it('R5: są dane, brak alergenów z profilu → safe', () => {
    const result = analyzeProduct(product({ allergenTags: ['en:milk'], ingredientsText: 'Mleko.' }), ['fish']);
    expect(result).toEqual({ status: 'safe', matches: [], hasData: true });
  });

  it('R6: brak jakichkolwiek danych o składzie → unknown', () => {
    expect(analyzeProduct(product(), ['milk']).status).toBe('unknown');
  });

  it('R7: deklaracja „zawiera” ma pierwszeństwo przed „może zawierać” dla tego samego alergenu', () => {
    const result = analyzeProduct(product({ allergenTags: ['en:nuts'], traceTags: ['en:nuts'] }), ['nuts']);
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0].source).toBe('contains');
  });

  it('R8: alergeny spoza profilu są ignorowane', () => {
    const result = analyzeProduct(product({ allergenTags: ['en:milk', 'en:eggs'] }), ['eggs']);
    expect(result.matches.map((m) => m.allergenId)).toEqual(['eggs']);
  });

  it('R9: pusty profil nigdy nie daje dopasowań', () => {
    const result = analyzeProduct(product({ allergenTags: ['en:milk'] }), []);
    expect(result.matches).toHaveLength(0);
    expect(result.status).toBe('safe');
  });

  it('R10: status danger dominuje nad warning przy wielu alergenach', () => {
    const result = analyzeProduct(
      product({ allergenTags: ['en:milk'], traceTags: ['en:gluten'] }),
      ['milk', 'gluten'],
    );
    expect(result.status).toBe('danger');
    expect(result.matches).toHaveLength(2);
  });

  it('R11: wyniki są posortowane od najgroźniejszych (zawiera → skład → ślady)', () => {
    const result = analyzeProduct(
      product({ traceTags: ['en:gluten'], allergenTags: ['en:milk'], ingredientsText: 'Mleko, jaja.' }),
      ['gluten', 'eggs', 'milk'],
    );
    expect(result.matches.map((m) => m.source)).toEqual(['contains', 'ingredients', 'traces']);
  });

  it('wykrywa siarczyny po numerze E (E220)', () => {
    const result = analyzeProduct(product({ ingredientsText: 'Wino, konserwant: E220.' }), ['sulphites']);
    expect(result.status).toBe('danger');
  });

  it('nie traktuje alergenu z „może zawierać” jako składnika głównego', () => {
    const result = analyzeProduct(product({ ingredientsText: 'Ryż, sól. Może zawierać mleko.' }), ['milk']);
    expect(result.status).toBe('warning');
  });
});

describe('findKeyword', () => {
  it('zwraca całe słowo zawierające rdzeń', () => {
    expect(findKeyword('mąka pszenna, woda', ['pszen'])).toBe('pszenna');
  });
  it('zwraca undefined, gdy brak dopasowania', () => {
    expect(findKeyword('ryż, sól', ['mlek'])).toBeUndefined();
  });
});

describe('resolveStatus', () => {
  it.each([
    [[], true, 'safe'],
    [[], false, 'unknown'],
    [[{ allergenId: 'milk', source: 'traces' }], true, 'warning'],
    [[{ allergenId: 'milk', source: 'contains' }], true, 'danger'],
    [[{ allergenId: 'milk', source: 'ingredients' }], true, 'danger'],
  ] as const)('dopasowania %j, hasData=%s → %s', (matches, hasData, expected) => {
    expect(resolveStatus([...matches], hasData)).toBe(expected);
  });
});
