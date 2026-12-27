import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LabelsPage from './LabelsPage';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LabelsPage', () => {
  it('loads labels and creates a label from the dialog', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => [{ id: 'quick-id', name: 'Quick' }] })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'dessert-id', name: 'Dessert' }) });
    vi.stubGlobal('fetch', fetchMock);
    render(<LabelsPage />);

    expect(await screen.findByText('Quick')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Add label' }));
    fireEvent.change(screen.getByLabelText(/label name/i), { target: { value: ' Dessert ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save label' }));

    expect(await screen.findByText('Dessert')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/labels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Dessert' })
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('edits a label using the prefilled dialog', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => [{ id: 'quick-id', name: 'Quick' }] })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'quick-id', name: 'Fast' }) });
    vi.stubGlobal('fetch', fetchMock);
    render(<LabelsPage />);

    await screen.findByText('Quick');
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const nameInput = screen.getByLabelText(/label name/i);
    expect(nameInput).toHaveValue('Quick');
    fireEvent.change(nameInput, { target: { value: 'Fast' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Fast')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/labels/quick-id', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Fast' })
    });
  });

  it('cancels without showing validation before the click completes', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    render(<LabelsPage />);

    await screen.findByText('No labels created yet.');
    await user.click(screen.getByRole('button', { name: 'Add label' }));
    const input = screen.getByRole('textbox', { name: /label name/i });
    const cancelButton = screen.getByRole('button', { name: /^cancel$/i });

    expect(input).toHaveFocus();
    await user.pointer([{ target: cancelButton, keys: '[MouseLeft>]' }]);

    expect(input).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await user.pointer([{ target: cancelButton, keys: '[/MouseLeft]' }]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('confirms before deleting a label', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => [{ id: 'quick-id', name: 'Quick' }] })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    render(<LabelsPage />);

    await screen.findByText('Quick');
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('dialog', { name: 'Delete label' })).toHaveTextContent(
      'It will be removed from every recipe'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete label' }));

    expect(await screen.findByText('No labels created yet.')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/labels/quick-id', { method: 'DELETE' });
  });
});
