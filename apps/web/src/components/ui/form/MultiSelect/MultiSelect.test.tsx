import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import MultiSelect, { type MultiSelectOption } from './MultiSelect';

const options: MultiSelectOption[] = [
  { id: 'quick', label: 'Quick' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'weeknight', label: 'Weeknight' }
];

function ControlledMultiSelect({ onCreate }: { onCreate?: (label: string) => void }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  return (
    <MultiSelect
      label="Labels"
      options={options}
      selectedIds={selectedIds}
      onChange={setSelectedIds}
      onCreate={onCreate}
    />
  );
}

describe('MultiSelect', () => {
  it('filters, selects, and removes options as chips', async () => {
    const user = userEvent.setup();
    render(<ControlledMultiSelect />);
    const combobox = screen.getByRole('combobox', { name: 'Labels' });

    await user.click(combobox);
    await user.type(combobox, 'week');
    await user.click(screen.getByRole('option', { name: 'Weeknight' }));

    expect(screen.getByText('Weeknight')).toBeInTheDocument();
    expect(combobox).toHaveValue('');
    expect(screen.queryByRole('option', { name: 'Weeknight' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Weeknight' }));
    expect(screen.queryByRole('button', { name: 'Remove Weeknight' })).not.toBeInTheDocument();
  });

  it('supports keyboard selection and removal', async () => {
    const user = userEvent.setup();
    render(<ControlledMultiSelect />);
    const combobox = screen.getByRole('combobox', { name: 'Labels' });

    await user.click(combobox);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByText('Dessert')).toBeInTheDocument();

    await user.type(combobox, '{Backspace}');
    expect(screen.queryByRole('button', { name: 'Remove Dessert' })).not.toBeInTheDocument();
  });

  it('delegates inline creation to the caller', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    render(<ControlledMultiSelect onCreate={onCreate} />);
    const combobox = screen.getByRole('combobox', { name: 'Labels' });

    await user.type(combobox, 'Vegetarian');
    await user.click(screen.getByRole('option', { name: 'Create "Vegetarian"' }));

    expect(onCreate).toHaveBeenCalledWith('Vegetarian');
    expect(combobox).toHaveValue('');
  });

  it('does not offer creation for an existing option name', async () => {
    const user = userEvent.setup();
    render(<ControlledMultiSelect onCreate={vi.fn()} />);

    await user.type(screen.getByRole('combobox', { name: 'Labels' }), 'quick');

    expect(screen.getByRole('option', { name: 'Quick' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /create/i })).not.toBeInTheDocument();
  });
});
