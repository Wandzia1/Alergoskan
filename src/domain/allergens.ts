/**
 * Katalog 14 alergenów wymienionych w załączniku II do rozporządzenia
 * Parlamentu Europejskiego i Rady (UE) nr 1169/2011.
 *
 * Każdy alergen ma:
 *  - identyfikator wewnętrzny (AllergenId),
 *  - nazwę wyświetlaną po polsku,
 *  - znaczniki taksonomii Open Food Facts (offTags),
 *  - słowa kluczowe do analizy tekstu składu (keywords) – używane,
 *    gdy produkt nie ma uzupełnionych znaczników alergenów.
 */
export type AllergenId =
  | 'gluten'
  | 'crustaceans'
  | 'eggs'
  | 'fish'
  | 'peanuts'
  | 'soybeans'
  | 'milk'
  | 'nuts'
  | 'celery'
  | 'mustard'
  | 'sesame'
  | 'sulphites'
  | 'lupin'
  | 'molluscs';

export interface Allergen {
  id: AllergenId;
  name: string;
  description: string;
  offTags: string[];
  keywords: string[];
}

export const ALLERGENS: readonly Allergen[] = [
  {
    id: 'gluten',
    name: 'Gluten',
    description: 'Zboża zawierające gluten: pszenica, żyto, jęczmień, owies, orkisz',
    offTags: ['en:gluten'],
    keywords: ['gluten', 'pszen', 'żyt', 'jęczmie', 'owies', 'owsian', 'orkisz', 'wheat', 'barley', 'rye', 'oats'],
  },
  {
    id: 'crustaceans',
    name: 'Skorupiaki',
    description: 'Skorupiaki i produkty pochodne (krewetki, kraby, homary)',
    offTags: ['en:crustaceans'],
    keywords: ['skorupiak', 'krewet', 'krab', 'homar', 'langust', 'crustacean', 'shrimp', 'prawn', 'crab', 'lobster'],
  },
  {
    id: 'eggs',
    name: 'Jaja',
    description: 'Jaja i produkty pochodne',
    offTags: ['en:eggs'],
    keywords: ['jaj', 'żółt', 'albumin', 'egg'],
  },
  {
    id: 'fish',
    name: 'Ryby',
    description: 'Ryby i produkty pochodne',
    offTags: ['en:fish'],
    keywords: ['ryb', 'łosoś', 'tuńczyk', 'dorsz', 'śledź', 'anchois', 'fish', 'salmon', 'tuna'],
  },
  {
    id: 'peanuts',
    name: 'Orzeszki ziemne',
    description: 'Orzeszki ziemne (arachidowe) i produkty pochodne',
    offTags: ['en:peanuts'],
    keywords: ['orzeszk', 'arachid', 'peanut', 'groundnut'],
  },
  {
    id: 'soybeans',
    name: 'Soja',
    description: 'Soja i produkty pochodne',
    offTags: ['en:soybeans'],
    keywords: ['soj', 'soy', 'lecytyna sojowa'],
  },
  {
    id: 'milk',
    name: 'Mleko',
    description: 'Mleko i produkty pochodne, łącznie z laktozą',
    offTags: ['en:milk'],
    keywords: ['mlek', 'mleczn', 'laktoz', 'serwatk', 'kazein', 'masł', 'śmietan', 'jogurt', 'milk', 'lactose', 'whey', 'casein', 'butter', 'cream'],
  },
  {
    id: 'nuts',
    name: 'Orzechy',
    description: 'Orzechy: migdały, laskowe, włoskie, nerkowca, pekan, brazylijskie, pistacjowe, makadamia',
    offTags: ['en:nuts'],
    keywords: ['migdał', 'orzech', 'nerkow', 'pekan', 'pistacj', 'makadami', 'almond', 'hazelnut', 'walnut', 'cashew', 'pistachio'],
  },
  {
    id: 'celery',
    name: 'Seler',
    description: 'Seler i produkty pochodne',
    offTags: ['en:celery'],
    keywords: ['seler', 'celery'],
  },
  {
    id: 'mustard',
    name: 'Gorczyca',
    description: 'Gorczyca i produkty pochodne (m.in. musztarda)',
    offTags: ['en:mustard'],
    keywords: ['gorczyc', 'musztard', 'mustard'],
  },
  {
    id: 'sesame',
    name: 'Sezam',
    description: 'Nasiona sezamu i produkty pochodne',
    offTags: ['en:sesame-seeds'],
    keywords: ['sezam', 'sesame', 'tahini'],
  },
  {
    id: 'sulphites',
    name: 'Siarczyny',
    description: 'Dwutlenek siarki i siarczyny w stężeniu powyżej 10 mg/kg lub 10 mg/l',
    offTags: ['en:sulphur-dioxide-and-sulphites'],
    keywords: ['siarczyn', 'dwutlenek siarki', 'disiarczyn', 'sulphite', 'sulfite', 'e220', 'e221', 'e222', 'e223', 'e224', 'e226', 'e227', 'e228'],
  },
  {
    id: 'lupin',
    name: 'Łubin',
    description: 'Łubin i produkty pochodne',
    offTags: ['en:lupin'],
    keywords: ['łubin', 'lupin'],
  },
  {
    id: 'molluscs',
    name: 'Mięczaki',
    description: 'Mięczaki i produkty pochodne (małże, ślimaki, kalmary)',
    offTags: ['en:molluscs'],
    keywords: ['mięczak', 'małż', 'ostryg', 'kalmar', 'ośmiornic', 'ślimak', 'mollusc', 'mussel', 'oyster', 'squid'],
  },
] as const;

const BY_ID = new Map<AllergenId, Allergen>(ALLERGENS.map((a) => [a.id, a]));

export function getAllergen(id: AllergenId): Allergen {
  const allergen = BY_ID.get(id);
  if (!allergen) {
    throw new Error(`Nieznany alergen: ${id}`);
  }
  return allergen;
}

export function isAllergenId(value: string): value is AllergenId {
  return BY_ID.has(value as AllergenId);
}
