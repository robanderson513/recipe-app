import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AppLayout from './AppLayout';

function renderAppLayout() {
  return render(
    <MemoryRouter>
      <AppLayout>
        <button type="button">Page action</button>
      </AppLayout>
    </MemoryRouter>
  );
}

describe('AppLayout', () => {
  it('closes the desktop navigation when clicking outside it', async () => {
    const user = userEvent.setup();
    renderAppLayout();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: 'Page action' }));
    expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the desktop navigation open when clicking inside it and still allows the menu to close it', async () => {
    const user = userEvent.setup();
    renderAppLayout();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const navigation = screen.getByLabelText('Desktop navigation');
    await user.click(within(navigation).getByRole('link', { name: 'Home' }));
    expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: 'Close navigation' }));
    expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  });
});
