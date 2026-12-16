/**
 * Dane testowe imitujące odpowiedzi API Open Food Facts v2.
 * Produkty są fikcyjne (kody z poprawną cyfrą kontrolną, nazwy wymyślone),
 * aby testy były deterministyczne i niezależne od zmian w bazie.
 */
export const PRODUCTS = {
  chocolateBar: {
    code: '5900000000015',
    body: {
      status: 1,
      product: {
        code: '5900000000015',
        product_name_pl: 'Baton mleczny z orzechami laskowymi',
        brands: 'Marka Testowa',
        allergens_tags: ['en:milk', 'en:nuts'],
        traces_tags: ['en:peanuts', 'en:gluten'],
        ingredients_text_pl:
          'Cukier, mleko pełne w proszku 25%, orzechy laskowe 15%, masło kakaowe, miazga kakaowa, emulgator: lecytyna słonecznikowa. Może zawierać orzeszki ziemne i gluten.',
      },
    },
  },
  oatBiscuits: {
    code: '5900000000022',
    body: {
      status: 1,
      product: {
        code: '5900000000022',
        product_name_pl: 'Ciastka owsiane',
        brands: 'Piekarnia Przykładowa',
        allergens_tags: [],
        traces_tags: [],
        ingredients_text_pl: 'Płatki owsiane 45%, mąka pszenna, cukier, olej rzepakowy, sól, substancja spulchniająca.',
      },
    },
  },
  riceCakes: {
    code: '5900000000039',
    body: {
      status: 1,
      product: {
        code: '5900000000039',
        product_name_pl: 'Wafle ryżowe naturalne',
        brands: 'Marka Testowa',
        allergens_tags: [],
        traces_tags: [],
        ingredients_text_pl: 'Ryż brązowy 99%, sól morska.',
      },
    },
  },
  noData: {
    code: '5900000000046',
    body: {
      status: 1,
      product: { code: '5900000000046', product_name: 'Napój owocowy', brands: 'Sok-Test' },
    },
  },
  notFoundCode: '5900000000053',
} as const;
