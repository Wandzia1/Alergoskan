import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import React from 'react';
import ProfileScreen from '../../src/app/(tabs)/profile';
import { useApp } from '../../src/state/AppContext';
import { TestProviders } from '../../test-utils/providers';
import { LocalRepository, MemoryStore } from '../../src/storage/storage';

describe('Ekran „Profil” (test integracyjny z AppProvider i repozytorium)', () => {
  it('wyświetla 14 kafelków alergenów jako pola wyboru', async () => {
    await render(
      <TestProviders repository={new LocalRepository(new MemoryStore())}>
        <ProfileScreen />
      </TestProviders>,
    );
    expect(screen.getAllByRole('checkbox')).toHaveLength(14);
    expect(screen.getByTestId('profile-count')).toHaveTextContent('Nic nie zaznaczono');
  });

  it('zaznaczenie alergenu zapisuje profil w repozytorium', async () => {
    const repo = new LocalRepository(new MemoryStore());
    const user = userEvent.setup();
    await render(
      <TestProviders repository={repo}>
        <ProfileScreen />
      </TestProviders>,
    );

    await user.press(screen.getByRole('checkbox', { name: 'Mleko' }));
    await user.press(screen.getByTestId('allergen-switch-sesame'));

    expect(screen.getByRole('checkbox', { name: 'Mleko' })).toBeChecked();
    expect(screen.getByTestId('profile-count')).toHaveTextContent('2 alergeny w profilu');
    await waitFor(async () => expect(await repo.loadProfile()).toEqual(['milk', 'sesame']));
  });

  it('ponowne naciśnięcie odznacza alergen', async () => {
    const repo = new LocalRepository(new MemoryStore());
    await repo.saveProfile(['eggs']);
    const user = userEvent.setup();
    await render(
      <TestProviders repository={repo}>
        <ProfileScreen />
      </TestProviders>,
    );

    await waitFor(() => expect(screen.getByTestId('allergen-switch-eggs')).toBeChecked());
    await user.press(screen.getByTestId('allergen-switch-eggs'));
    expect(screen.getByTestId('allergen-switch-eggs')).not.toBeChecked();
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
