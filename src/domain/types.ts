import type { AllergenId } from './allergens';

/** Znormalizowany opis produktu niezależny od formatu zewnętrznego API. */
export interface Product {
  code: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  /** Znaczniki alergenów deklarowanych w składzie, np. "en:milk". */
  allergenTags: string[];
  /** Znaczniki alergenów deklarowanych jako „może zawierać”. */
  traceTags: string[];
  /** Tekst składu w języku polskim lub, w razie braku, w innym dostępnym. */
  ingredientsText?: string;
}

export type MatchSource = 'contains' | 'traces' | 'ingredients';

export interface AllergenMatch {
  allergenId: AllergenId;
  source: MatchSource;
  /** Fragment składu, który spowodował dopasowanie (dla source = 'ingredients'). */
  evidence?: string;
}

/**
 * danger  – produkt zawiera alergen z profilu użytkownika,
 * warning – produkt może zawierać śladowe ilości alergenu z profilu,
 * safe    – brak alergenów z profilu w dostępnych danych,
 * unknown – dane o składzie są niewystarczające, aby wydać ocenę.
 */
export type SafetyStatus = 'danger' | 'warning' | 'safe' | 'unknown';

export interface AnalysisResult {
  status: SafetyStatus;
  matches: AllergenMatch[];
  /** Czy produkt miał jakiekolwiek dane o składzie lub alergenach. */
  hasData: boolean;
}

export interface HistoryEntry {
  code: string;
  name: string;
  brand?: string;
  status: SafetyStatus;
  scannedAt: string; // ISO 8601
}
