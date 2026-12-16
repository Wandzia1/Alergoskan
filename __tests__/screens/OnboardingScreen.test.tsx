import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import React from 'react';
import OnboardingScreen from '../../src/app/onboarding';
import { LocalRepository, MemoryStore } from '../../src/storage/storage';
import { TestProviders } from '../../test-utils/providers';

const mockReplace = jest.fn();
const mockRequestPermission = jest.fn(() => Promise.resolve({ granted: true }));

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace, push: jest.fn() }) }));
jest.mock('expo-camera', () => ({ useCameraPermissions: () => [null, mockRequestPermission] }));

async function renderOnboarding(repo = new LocalRepository(new MemoryStore())) {
  await render(
    <TestProviders repository={repo}>
      <OnboardingScreen />
    </TestProviders>,
  );
  return repo;
}

describe('Ekran powitalny (test integracyjny)', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockRequestPermission.mockClear();
  });

  it('prowadzi przez 3 kroki, zapisuje profil i oznacza ukończenie', async () => {
    const user = userEvent.setup();
    const repo = await renderOnboarding();

    expect(screen.getByTestId('onboarding-step-1')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Zaczynamy' }));

    expect(screen.getByTestId('onboarding-step-2')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Pomiń na razie' })).toBeOnTheScreen();
    await user.press(screen.getByRole('checkbox', { name: 'Orzeszki ziemne' }));
    await user.press(screen.getByRole('button', { name: 'Dalej' }));

    expect(screen.getByTestId('onboarding-step-3')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Włącz aparat i zacznij' }));

    expect(mockRequestPermission).toHaveBeenCalled();
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/'));
    await waitFor(async () => expect(await repo.loadOnboarded()).toBe(true));
    expect(await repo.loadProfile()).toEqual(['peanuts']);
  });

  it('pozwala pominąć zgodę na aparat', async () => {
    const user = userEvent.setup();
    const repo = await renderOnboarding();

    await user.press(screen.getByTestId('onboarding-next'));
    await user.press(screen.getByTestId('onboarding-next'));
    await user.press(screen.getByRole('button', { name: 'Później' }));

    expect(mockRequestPermission).not.toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith('/');
    await waitFor(async () => expect(await repo.loadOnboarded()).toBe(true));
  });
});
