import { render, screen, userEvent } from '@testing-library/react-native';
import React from 'react';
import { ManualCodeInput } from '../../src/components/ManualCodeInput';

describe('ManualCodeInput', () => {
  it('przekazuje znormalizowany, poprawny kod po naciśnięciu „Sprawdź”', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    await render(<ManualCodeInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('manual-code-input'), '590 1234 123457');
    await user.press(screen.getByRole('button', { name: 'Sprawdź produkt' }));

    expect(onSubmit).toHaveBeenCalledWith('5901234123457');
    expect(screen.queryByTestId('manual-code-error')).toBeNull();
  });

  it('pokazuje komunikat błędu i nie wywołuje onSubmit dla błędnej cyfry kontrolnej', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    await render(<ManualCodeInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('manual-code-input'), '5901234123458');
    await user.press(screen.getByTestId('manual-code-submit'));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Nieprawidłowa cyfra kontrolna');
  });

  it('ukrywa komunikat błędu po rozpoczęciu poprawiania kodu', async () => {
    const user = userEvent.setup();
    await render(<ManualCodeInput onSubmit={jest.fn()} />);

    await user.press(screen.getByTestId('manual-code-submit'));
    expect(screen.getByTestId('manual-code-error')).toHaveTextContent('Wpisz kod kreskowy');

    await user.type(screen.getByTestId('manual-code-input'), '5');
    expect(screen.queryByTestId('manual-code-error')).toBeNull();
  });
});
