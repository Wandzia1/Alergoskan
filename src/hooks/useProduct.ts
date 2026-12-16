import { useCallback, useEffect, useState } from 'react';
import { FetchProductError, errorMessage, fetchProduct } from '../api/openFoodFacts';
import type { Product } from '../domain/types';

export type ProductState =
  | { kind: 'loading' }
  | { kind: 'success'; product: Product }
  | { kind: 'error'; message: string; notFound: boolean };

export type ProductFetcher = (code: string) => Promise<Product>;

/**
 * Hook pobierający produkt po kodzie kreskowym. Funkcję pobierającą można
 * wstrzyknąć (np. atrapę w testach), domyślnie używany jest klient Open Food Facts.
 */
export function useProduct(code: string, fetcher: ProductFetcher = fetchProduct) {
  const [state, setState] = useState<ProductState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ kind: 'loading' });
    fetcher(code)
      .then((product) => {
        if (active) setState({ kind: 'success', product });
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof FetchProductError) {
          setState({ kind: 'error', message: error.message, notFound: error.code === 'NOT_FOUND' });
        } else {
          setState({ kind: 'error', message: errorMessage('NETWORK'), notFound: false });
        }
      });
    return () => {
      active = false;
    };
  }, [code, fetcher, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
}
