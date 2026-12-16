import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { hapticForStatus, playStatusHaptic } from '../../src/platform/haptics';

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

const notify = Haptics.notificationAsync as jest.Mock;

describe('hapticForStatus', () => {
  it.each([
    ['danger', 'error'],
    ['warning', 'warning'],
    ['safe', 'success'],
    ['unknown', null],
  ] as const)('%s → %s', (status, expected) => {
    expect(hapticForStatus(status)).toBe(expected);
  });
});

describe('playStatusHaptic', () => {
  const originalOS = Platform.OS;
  afterEach(() => {
    notify.mockClear();
    Object.defineProperty(Platform, 'OS', { value: originalOS });
  });

  it('wywołuje wibrację typu „error” dla produktu z alergenem', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios' });
    await playStatusHaptic('danger');
    expect(notify).toHaveBeenCalledWith('error');
  });

  it('nie wibruje przy braku danych', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios' });
    await playStatusHaptic('unknown');
    expect(notify).not.toHaveBeenCalled();
  });

  it('nie wibruje w wersji web', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'web' });
    await playStatusHaptic('danger');
    expect(notify).not.toHaveBeenCalled();
  });

  it('błąd modułu wibracji nie przerywa działania aplikacji', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios' });
    notify.mockRejectedValueOnce(new Error('brak modułu'));
    await expect(playStatusHaptic('warning')).resolves.toBeUndefined();
  });
});
