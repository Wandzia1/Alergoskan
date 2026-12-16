import { ALLERGENS, type AllergenId } from './allergens';
import type { AllergenMatch, AnalysisResult, Product, SafetyStatus } from './types';

/**
 * Sprowadza tekst do postaci ułatwiającej wyszukiwanie słów kluczowych:
 * małe litery, pojedyncze spacje. Polskie znaki diakrytyczne są zachowane,
 * ponieważ słowa kluczowe również je zawierają.
 */
export function normalizeText(text: string): string {
  return text.toLocaleLowerCase('pl-PL').replace(/\s+/g, ' ').trim();
}

/**
 * Wyodrębnia z tekstu składu fragmenty dotyczące śladowych ilości,
 * np. „Może zawierać orzechy i sezam.”, aby nie traktować ich jak składników.
 */
export function splitTraces(ingredients: string): { main: string; traces: string } {
  const normalized = normalizeText(ingredients);
  const pattern = /(może zawierać|moze zawierac|may contain)[^.]*\.?/g;
  const traces: string[] = [];
  const main = normalized.replace(pattern, (fragment) => {
    traces.push(fragment);
    return ' ';
  });
  return { main: main.replace(/\s+/g, ' ').trim(), traces: traces.join(' ') };
}

/**
 * Zwraca całe słowo z tekstu, w którym wystąpiło słowo kluczowe
 * (np. dla rdzenia „pszen” zwraca „pszenna”), lub undefined.
 */
export function findKeyword(text: string, keywords: string[]): string | undefined {
  for (const keyword of keywords) {
    const index = text.indexOf(keyword);
    if (index === -1) continue;
    let start = index;
    let end = index + keyword.length;
    while (start > 0 && /[\p{L}\d]/u.test(text[start - 1])) start--;
    while (end < text.length && /[\p{L}\d]/u.test(text[end])) end++;
    return text.slice(start, end);
  }
  return undefined;
}

/** Waga źródła dopasowania – służy do sortowania wyników od najgroźniejszych. */
const SOURCE_SEVERITY = { contains: 0, ingredients: 1, traces: 2 } as const;

/**
 * Główna funkcja domenowa: porównuje produkt z profilem alergii użytkownika.
 *
 * Kolejność źródeł (od najbardziej wiarygodnego):
 *  1. znaczniki allergens_tags – producent deklaruje obecność alergenu,
 *  2. słowa kluczowe w tekście składu – gdy znaczniki są niekompletne,
 *  3. znaczniki traces_tags i fraza „może zawierać” – ryzyko zanieczyszczenia.
 *
 * Dla każdego alergenu z profilu zwracane jest co najwyżej jedno dopasowanie,
 * o najwyższym priorytecie.
 */
export function analyzeProduct(product: Product, profile: AllergenId[]): AnalysisResult {
  const allergenTags = new Set(product.allergenTags);
  const traceTags = new Set(product.traceTags);
  const { main, traces } = splitTraces(product.ingredientsText ?? '');

  const hasData = allergenTags.size > 0 || traceTags.size > 0 || main.length > 0;
  const matches: AllergenMatch[] = [];

  for (const allergen of ALLERGENS) {
    if (!profile.includes(allergen.id)) continue;

    if (allergen.offTags.some((tag) => allergenTags.has(tag))) {
      matches.push({ allergenId: allergen.id, source: 'contains' });
      continue;
    }

    const evidence = findKeyword(main, allergen.keywords);
    if (evidence) {
      matches.push({ allergenId: allergen.id, source: 'ingredients', evidence });
      continue;
    }

    const traceEvidence = findKeyword(traces, allergen.keywords);
    if (allergen.offTags.some((tag) => traceTags.has(tag)) || traceEvidence) {
      matches.push({ allergenId: allergen.id, source: 'traces', evidence: traceEvidence });
    }
  }

  matches.sort((a, b) => SOURCE_SEVERITY[a.source] - SOURCE_SEVERITY[b.source]);
  return { status: resolveStatus(matches, hasData), matches, hasData };
}

export function resolveStatus(matches: AllergenMatch[], hasData: boolean): SafetyStatus {
  if (matches.some((m) => m.source === 'contains' || m.source === 'ingredients')) {
    return 'danger';
  }
  if (matches.some((m) => m.source === 'traces')) {
    return 'warning';
  }
  return hasData ? 'safe' : 'unknown';
}
