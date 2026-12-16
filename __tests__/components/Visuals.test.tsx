import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';
import { AllergenGrid } from '../../src/components/AllergenGrid';
import { AllergenIcon } from '../../src/components/AllergenIcon';
import * as Icons from '../../src/components/Icons';
import { ScannerFrame } from '../../src/components/ScannerFrame';
import { ALLERGENS } from '../../src/domain/allergens';

describe('AllergenIcon', () => {
  it.each(ALLERGENS.map((a) => a.id))('renderuje ikonę dla alergenu „%s”', async (id) => {
    await render(<AllergenIcon id={id} color="#C6F432" />);
    expect(screen.getByTestId(`allergen-icon-${id}`, { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('Icons', () => {
  it('każda ikona interfejsu renderuje się bez błędów', async () => {
    for (const [name, Icon] of Object.entries(Icons)) {
      const { unmount } = await render(<Icon color="#FFFFFF" />);
      expect(name).toMatch(/Icon$/);
      await unmount();
    }
  });
});

describe('AllergenGrid', () => {
  it('oznacza zaznaczone alergeny i zgłasza naciśnięcie', async () => {
    const onToggle = jest.fn();
    const user = userEvent.setup();
    await render(<AllergenGrid selected={['milk']} onToggle={onToggle} />);

    expect(screen.getByRole('checkbox', { name: 'Mleko' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Gluten' })).not.toBeChecked();
    await user.press(screen.getByRole('checkbox', { name: 'Gluten' }));
    expect(onToggle).toHaveBeenCalledWith('gluten');
  });
});

describe('ScannerFrame', () => {
  it('renderuje ramkę z animacją i bez niej', async () => {
    const { unmount } = await render(<ScannerFrame />);
    expect(screen.getByTestId('scanner-frame')).toBeTruthy();
    await unmount();
    await render(<ScannerFrame animate={false} />);
    expect(screen.getByTestId('scanner-frame')).toBeTruthy();
  });
});
