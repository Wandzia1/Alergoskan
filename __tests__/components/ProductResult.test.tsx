import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { ProductResult, summarizeMatches } from '../../src/components/ProductResult';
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
    ['danger', 'NIE JEDZ.', 'Zawiera Twoje alergeny'],
    ['warning', 'UWAŻAJ.', 'Może zawierać Twoje alergeny'],
    ['safe', 'BEZ TWOICH', 'Brak Twoich alergenów'],
    ['unknown', 'BRAK', 'Brak danych o składzie'],
  ] as const)('status %s: hasło „%s” i opis dla czytnika ekranu', async (status, headline, title) => {
    await render(<StatusBanner status={status} animate={false} />);
    expect(screen.getByTestId(`status-${status}`)).toHaveTextContent(new RegExp(headline));
    expect(screen.getByRole('alert')).toHaveAccessibleName(new RegExp(title));
  });

  it('przekazuje szczegóły dopasowań w etykiecie dostępności', async () => {
    await render(<StatusBanner status="danger" detail="Zawiera: mleko." animate={false} />);
    expect(screen.getByRole('alert')).toHaveAccessibleName('Zawiera Twoje alergeny. Zawiera: mleko.');
  });

  it('pokazuje przycisk powrotu, gdy przekazano onBack', async () => {
    const onBack = jest.fn();
    await render(<StatusBanner status="safe" onBack={onBack} animate={false} />);
    expect(screen.getByRole('button', { name: 'Wróć' })).toBeOnTheScreen();
  });

  it('renderuje się z animacją wejścia', async () => {
    await render(<StatusBanner status="warning" />);
    expect(screen.getByTestId('status-warning')).toBeOnTheScreen();
  });
});

describe('summarizeMatches', () => {
  it('łączy alergeny obecne i możliwe ślady w jedno zdanie', () => {
    expect(summarizeMatches(analyzeProduct(chocolate, ['milk', 'nuts', 'gluten']))).toBe(
      'Zawiera: mleko, orzechy. Może zawierać: gluten.',
    );
  });

  it('zwraca undefined bez dopasowań', () => {
    expect(summarizeMatches(analyzeProduct(chocolate, ['fish']))).toBeUndefined();
  });
});

describe('ProductResult', () => {
  it('wyświetla dane produktu, status i listę dopasowań', async () => {
    const analysis = analyzeProduct(chocolate, ['milk', 'gluten']);
    await render(<ProductResult product={chocolate} analysis={analysis} profileEmpty={false} animate={false} />);

    expect(screen.getByTestId('product-name')).toHaveTextContent('Baton mleczny z orzechami laskowymi');
    expect(screen.getByText(/Marka Testowa · EAN 5900000000015/)).toBeOnTheScreen();
    expect(screen.getByTestId('status-danger')).toBeOnTheScreen();
    expect(screen.getByTestId('match-milk')).toHaveTextContent(/deklaracja producenta/);
    expect(screen.getByTestId('match-milk')).toHaveTextContent(/ZAWIERA/);
    expect(screen.getByTestId('match-gluten')).toHaveTextContent(/MOŻE ZAWIERAĆ/);
    expect(screen.getByText(/Open Food Facts/)).toBeOnTheScreen();
  });

  it('wyróżnia w składzie słowo odpowiadające alergenowi', async () => {
    const analysis = analyzeProduct(chocolate, ['milk']);
    await render(<ProductResult product={chocolate} analysis={analysis} profileEmpty={false} animate={false} />);
    expect(screen.getByText('mleko')).toBeOnTheScreen();
  });

  it('przy pustym profilu pokazuje zachętę zamiast statusu', async () => {
    const analysis = analyzeProduct(chocolate, []);
    await render(<ProductResult product={chocolate} analysis={analysis} profileEmpty animate={false} />);

    expect(screen.getByTestId('empty-profile-notice')).toHaveTextContent(/USTAW/);
    expect(screen.queryByTestId('status-safe')).toBeNull();
  });

  it('informuje o braku składu', async () => {
    const product: Product = { code: '1', name: 'Napój', allergenTags: [], traceTags: [] };
    await render(
      <ProductResult product={product} analysis={analyzeProduct(product, ['milk'])} profileEmpty={false} animate={false} />,
    );

    expect(screen.getByTestId('status-unknown')).toBeOnTheScreen();
    expect(screen.getByTestId('ingredients')).toHaveTextContent('Brak informacji o składzie w bazie danych.');
  });

  it('wyświetla zdjęcie produktu, gdy jest dostępne', async () => {
    const product: Product = { ...chocolate, imageUrl: 'https://example.org/a.jpg' };
    await render(
      <ProductResult product={product} analysis={analyzeProduct(product, ['milk'])} profileEmpty={false} animate={false} />,
    );
    expect(screen.getByLabelText(`Zdjęcie produktu ${product.name}`)).toBeOnTheScreen();
  });
});
