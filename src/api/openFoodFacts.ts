import type { Product } from '../domain/types';

export const OFF_BASE_URL = 'https://world.openfoodfacts.org';
export const APP_USER_AGENT = 'AlergoSkan/1.0 (praca inzynierska; iOS)';

/** Pobierane są tylko pola potrzebne aplikacji – mniejsza odpowiedź i szybsze działanie. */
export const OFF_FIELDS = [
  'code',
  'product_name',
  'product_name_pl',
  'brands',
  'image_front_small_url',
  'allergens_tags',
  'traces_tags',
  'ingredients_text_pl',
  'ingredients_text',
] as const;

/** Fragment odpowiedzi API Open Food Facts v2 wykorzystywany przez aplikację. */
export interface OffProductDto {
  code?: string;
  product_name?: string;
  product_name_pl?: string;
  brands?: string;
  image_front_small_url?: string;
  allergens_tags?: string[];
  traces_tags?: string[];
  ingredients_text_pl?: string;
  ingredients_text?: string;
}

export interface OffResponseDto {
  status: 0 | 1;
  status_verbose?: string;
  product?: OffProductDto;
}

export type FetchProductErrorCode = 'NOT_FOUND' | 'NETWORK' | 'TIMEOUT' | 'SERVER' | 'INVALID_RESPONSE';

export class FetchProductError extends Error {
  constructor(public readonly code: FetchProductErrorCode, message: string) {
    super(message);
    this.name = 'FetchProductError';
  }
}

const ERROR_MESSAGES: Record<FetchProductErrorCode, string> = {
  NOT_FOUND: 'Nie znaleziono produktu w bazie Open Food Facts.',
  NETWORK: 'Brak połączenia z internetem. Sprawdź sieć i spróbuj ponownie.',
  TIMEOUT: 'Serwer nie odpowiada. Spróbuj ponownie za chwilę.',
  SERVER: 'Błąd serwera bazy produktów. Spróbuj ponownie później.',
  INVALID_RESPONSE: 'Otrzymano niepoprawne dane z serwera.',
};

export function errorMessage(code: FetchProductErrorCode): string {
  return ERROR_MESSAGES[code];
}

function firstNonEmpty(...values: (string | undefined)[]): string | undefined {
  return values.map((v) => v?.trim()).find((v) => v && v.length > 0);
}

/** Mapuje obiekt DTO z API na model domenowy aplikacji. */
export function mapOffProduct(code: string, dto: OffProductDto): Product {
  return {
    code: dto.code ?? code,
    name: firstNonEmpty(dto.product_name_pl, dto.product_name) ?? 'Produkt bez nazwy',
    brand: firstNonEmpty(dto.brands?.split(',')[0]),
    imageUrl: dto.image_front_small_url,
    allergenTags: Array.isArray(dto.allergens_tags) ? dto.allergens_tags : [],
    traceTags: Array.isArray(dto.traces_tags) ? dto.traces_tags : [],
    ingredientsText: firstNonEmpty(dto.ingredients_text_pl, dto.ingredients_text),
  };
}

export interface FetchProductOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  baseUrl?: string;
}

/**
 * Pobiera produkt z API Open Food Facts v2 po kodzie kreskowym.
 * Do serwera przesyłany jest wyłącznie kod produktu – profil alergii
 * użytkownika nigdy nie opuszcza urządzenia.
 */
export async function fetchProduct(code: string, options: FetchProductOptions = {}): Promise<Product> {
  const { fetchImpl = fetch, timeoutMs = 10_000, baseUrl = OFF_BASE_URL } = options;
  const url = `${baseUrl}/api/v2/product/${encodeURIComponent(code)}?fields=${OFF_FIELDS.join(',')}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetchImpl(url, {
      headers: { Accept: 'application/json', 'User-Agent': APP_USER_AGENT },
      signal: controller.signal,
    });
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new FetchProductError(aborted ? 'TIMEOUT' : 'NETWORK', errorMessage(aborted ? 'TIMEOUT' : 'NETWORK'));
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) {
    throw new FetchProductError('NOT_FOUND', errorMessage('NOT_FOUND'));
  }
  if (!response.ok) {
    throw new FetchProductError('SERVER', errorMessage('SERVER'));
  }

  let body: OffResponseDto;
  try {
    body = (await response.json()) as OffResponseDto;
  } catch {
    throw new FetchProductError('INVALID_RESPONSE', errorMessage('INVALID_RESPONSE'));
  }

  if (body.status !== 1 || !body.product) {
    throw new FetchProductError('NOT_FOUND', errorMessage('NOT_FOUND'));
  }
  return mapOffProduct(code, body.product);
}
