import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import ProfileScreen from '../../src/app/(tabs)/profile';
import { AppProvider, useApp } from '../../src/state/AppContext';
import { LocalRepository, MemoryStore } from '../../src/storage/storage';

describe('Ekran „Mój profil” (test integracyjny z AppProvider i repozytorium)', () => {
  it('wyświetla 14 przełączników alergenów', async () => {
    await render(
      <AppProvider repository={new LocalRepository(new MemoryStore())}>
        <ProfileScreen />
      </AppProvider>,
    );
    expect(screen.getAllByTestId(/^allergen-switch-/)).toHaveLength(14);
  });

  it('zaznaczenie alergenu zapisuje profil w repozytorium', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await render(
      <AppProvider repository={repo}>
        <ProfileScreen />
      </AppProvider>,
    );

    await fireEvent(screen.getByTestId('allergen-switch-milk'), 'valueChange', true);
    await fireEvent(screen.getByTestId('allergen-switch-sesame'), 'valueChange', true);

    expect(screen.getByTestId('allergen-switch-milk')).toHaveProp('value', true);
    await waitFor(async () => expect(await repo.loadProfile()).toEqual(['milk', 'sesame']));
  });

  it('ponowne naciśnięcie odznacza alergen', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await repo.saveProfile(['eggs']);
    await render(
      <AppProvider repository={repo}>
        <ProfileScreen />
      </AppProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('allergen-switch-eggs')).toHaveProp('value', true));
    await fireEvent(screen.getByTestId('allergen-switch-eggs'), 'valueChange', false);
    await waitFor(async () => expect(await repo.loadProfile()).toEqual([]));
  });
});

describe('useApp', () => {
  it('zgłasza błąd poza AppProvider', async () => {
    const Broken = () => {
      useApp();
      return null;
    };
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(render(<Broken />)).rejects.toThrow('useApp musi być użyty wewnątrz AppProvider');
    spy.mockRestore();
  });
});
