import { APP_USER_AGENT, FetchProductError, fetchProduct, mapOffProduct } from '../../src/api/openFoodFacts';

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('mapOffProduct', () => {
  it('preferuje polską nazwę i polski skład', () => {
    const p = mapOffProduct('1', {
      product_name: 'Milk chocolate',
      product_name_pl: 'Czekolada mleczna',
      ingredients_text: 'Sugar, milk',
      ingredients_text_pl: 'Cukier, mleko',
      brands: 'Firma A, Firma B',
      allergens_tags: ['en:milk'],
    });
    expect(p).toMatchObject({
      name: 'Czekolada mleczna',
      ingredientsText: 'Cukier, mleko',
      brand: 'Firma A',
      allergenTags: ['en:milk'],
      traceTags: [],
    });
  });

  it('używa wartości zastępczych przy brakujących polach', () => {
    const p = mapOffProduct('5900000000046', { product_name_pl: '  ' });
    expect(p.name).toBe('Produkt bez nazwy');
    expect(p.code).toBe('5900000000046');
    expect(p.ingredientsText).toBeUndefined();
  });
});

describe('fetchProduct', () => {
  it('buduje poprawny adres API v2 z listą pól i nagłówkiem User-Agent', async () => {
    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse(200, { status: 1, product: { product_name: 'X' } }));
    await fetchProduct('5900000000015', { fetchImpl });

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toMatch(/^https:\/\/world\.openfoodfacts\.org\/api\/v2\/product\/5900000000015\?fields=/);
    expect(url).toContain('allergens_tags');
    expect(url).toContain('traces_tags');
    expect(init.headers['User-Agent']).toBe(APP_USER_AGENT);
  });

  it('nie przesyła do serwera żadnych danych o profilu użytkownika', async () => {
    const fetchImpl = jest.fn().mockResolvedValue(jsonResponse(200, { status: 1, product: {} }));
    await fetchProduct('5900000000015', { fetchImpl });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).not.toMatch(/milk|gluten|profile/);
    expect(init.body).toBeUndefined();
  });

  it('zwraca zmapowany produkt przy odpowiedzi 200 i status=1', async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { status: 1, product: { product_name: 'Wafle', allergens_tags: [] } }));
    const p = await fetchProduct('5900000000039', { fetchImpl });
    expect(p.name).toBe('Wafle');
  });

  it.each([
    ['HTTP 404', jsonResponse(404, { status: 0 }), 'NOT_FOUND'],
    ['status=0 przy HTTP 200', jsonResponse(200, { status: 0, status_verbose: 'product not found' }), 'NOT_FOUND'],
    ['HTTP 500', jsonResponse(500, {}), 'SERVER'],
    ['HTTP 429 (limit zapytań)', jsonResponse(429, {}), 'SERVER'],
  ])('%s → błąd %s', async (_label, response, code) => {
    const fetchImpl = jest.fn().mockResolvedValue(response);
    await expect(fetchProduct('5900000000015', { fetchImpl })).rejects.toMatchObject({ code });
  });

  it('niepoprawny JSON → INVALID_RESPONSE', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });
    await expect(fetchProduct('1', { fetchImpl })).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('błąd sieci → NETWORK', async () => {
    const fetchImpl = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    const promise = fetchProduct('1', { fetchImpl });
    await expect(promise).rejects.toBeInstanceOf(FetchProductError);
    await expect(promise).rejects.toMatchObject({ code: 'NETWORK' });
  });

  it('przekroczenie limitu czasu → TIMEOUT', async () => {
    jest.useFakeTimers();
    const fetchImpl = jest.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal!.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        }),
    );
    const promise = fetchProduct('1', { fetchImpl: fetchImpl as unknown as typeof fetch, timeoutMs: 5000 });
    jest.advanceTimersByTime(5000);
    await expect(promise).rejects.toMatchObject({ code: 'TIMEOUT' });
    jest.useRealTimers();
  });
});
