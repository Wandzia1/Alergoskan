import { act, renderHook, waitFor } from '@testing-library/react-native';
import { FetchProductError } from '../../src/api/openFoodFacts';
import type { Product } from '../../src/domain/types';
import { useProduct } from '../../src/hooks/useProduct';

const product: Product = { code: '1', name: 'Wafle', allergenTags: [], traceTags: [] };

describe('useProduct', () => {
  it('przechodzi ze stanu loading do success', async () => {
    const fetcher = jest.fn().mockResolvedValue(product);
    const { result } = await renderHook(() => useProduct('1', fetcher));

    await waitFor(() => expect(result.current.state).toEqual({ kind: 'success', product }));
    expect(fetcher).toHaveBeenCalledWith('1');
  });

  it('oznacza brak produktu w bazie jako notFound', async () => {
    const fetcher = jest.fn().mockRejectedValue(new FetchProductError('NOT_FOUND', 'Nie znaleziono'));
    const { result } = await renderHook(() => useProduct('1', fetcher));

    await waitFor(() => expect(result.current.state).toMatchObject({ kind: 'error', notFound: true }));
  });

  it('nieznany wyjątek traktuje jako błąd sieci', async () => {
    const fetcher = jest.fn().mockRejectedValue(new Error('boom'));
    const { result } = await renderHook(() => useProduct('1', fetcher));

    await waitFor(() =>
      expect(result.current.state).toMatchObject({ kind: 'error', notFound: false, message: expect.stringMatching(/połączenia/) }),
    );
  });

  it('retry ponawia pobieranie po błędzie', async () => {
    const fetcher = jest
      .fn()
      .mockRejectedValueOnce(new FetchProductError('NETWORK', 'Brak połączenia'))
      .mockResolvedValueOnce(product);
    const { result } = await renderHook(() => useProduct('1', fetcher));

    await waitFor(() => expect(result.current.state.kind).toBe('error'));
    await act(async () => result.current.retry());
    await waitFor(() => expect(result.current.state.kind).toBe('success'));
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
