import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { ProductResult } from '../../src/components/ProductResult';
import { StatusBanner } from '../../src/components/StatusBanner';
import { analyzeProduct } from '../../src/domain/analyzeProduct';
import type { Product } from '../../src/domain/types';

const chocolate: Product = {
  code: '5900000000015',
  name: 'Baton mleczny z orzechami laskowymi',
  brand: 'Marka Testowa',
  allergenTags: ['en:milk', 'en:nuts'],
  traceTags: ['en:gluten'],
  ingredientsText: 'Cukier, mleko pełne w proszku, orzechy laskowe. Może zawierać gluten.',
};

describe('StatusBanner', () => {
  it.each([
    ['danger', 'Zawiera Twoje alergeny'],
    ['warning', 'Może zawierać Twoje alergeny'],
    ['safe', 'Brak Twoich alergenów'],
    ['unknown', 'Brak danych o składzie'],
  ] as const)('status %s ma tytuł „%s” i etykietę dostępności', async (status, title) => {
    await render(<StatusBanner status={status} />);
    const banner = screen.getByTestId(`status-${status}`);
    expect(banner).toHaveTextContent(new RegExp(title));
    expect(banner).toHaveAccessibleName(new RegExp(title));
  });
});

describe('ProductResult', () => {
  it('wyświetla dane produktu, status i listę dopasowań', async () => {
    const analysis = analyzeProduct(chocolate, ['milk', 'gluten']);
    await render(<ProductResult product={chocolate} analysis={analysis} profileEmpty={false} />);

    expect(screen.getByTestId('product-name')).toHaveTextContent('Baton mleczny z orzechami laskowymi');
    expect(screen.getByText('Marka Testowa')).toBeOnTheScreen();
    expect(screen.getByTestId('status-danger')).toBeOnTheScreen();
    expect(screen.getByTestId('match-milk')).toHaveTextContent(/zawiera \(deklaracja producenta\)/);
    expect(screen.getByTestId('match-gluten')).toHaveTextContent(/może zawierać śladowe ilości/);
    expect(screen.getByText(/Open Food Facts/)).toBeOnTheScreen();
  });

  it('przy pustym profilu pokazuje zachętę zamiast statusu', async () => {
    const analysis = analyzeProduct(chocolate, []);
    await render(<ProductResult product={chocolate} analysis={analysis} profileEmpty />);

    expect(screen.getByTestId('empty-profile-notice')).toBeOnTheScreen();
    expect(screen.queryByTestId('status-safe')).toBeNull();
  });

  it('informuje o braku składu', async () => {
    const product: Product = { code: '1', name: 'Napój', allergenTags: [], traceTags: [] };
    await render(<ProductResult product={product} analysis={analyzeProduct(product, ['milk'])} profileEmpty={false} />);

    expect(screen.getByTestId('status-unknown')).toBeOnTheScreen();
    expect(screen.getByTestId('ingredients')).toHaveTextContent('Brak informacji o składzie w bazie danych.');
  });
});
