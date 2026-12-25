import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AppLayout from './AppLayout';

function renderAppLayout(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppLayout>
        <button type="button">Page action</button>
      </AppLayout>
    </MemoryRouter>
  );
}

describe('AppLayout', () => {
  it.each(['/', '/recipes'])('shows the bottom navigation on the main page %s', (pathname) => {
    const { container } = renderAppLayout(pathname);

    expect(container.querySelector('.mobile-navigation')).toBeInTheDocument();
  });

  it.each(['/recipes/new', '/labels'])('hides the bottom navigation on the detail page %s', (pathname) => {
    const { container } = renderAppLayout(pathname);

    expect(container.querySelector('.mobile-navigation')).not.toBeInTheDocument();
  });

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
