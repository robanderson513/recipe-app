import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RecipeListPage from './RecipeListPage';

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderRecipeList() {
  return render(
    <MemoryRouter initialEntries={['/recipes']}>
      <RecipeListPage />
    </MemoryRouter>
  );
}

describe('RecipeListPage', () => {
  it('loads recipes and displays their labels', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            id: 'recipe-id',
            name: 'Lemon pasta',
            description: 'A bright pasta.',
            labels: [
              { id: 'quick-id', name: 'Quick' },
              { id: 'vegetarian-id', name: 'Vegetarian' }
            ]
          }
        ]
      })
    );

    renderRecipeList();
    expect(screen.getByText('Loading your recipes...')).toBeInTheDocument();

    expect(await screen.findByText('Lemon pasta')).toBeInTheDocument();
    expect(screen.getByText('A bright pasta.')).toBeInTheDocument();
    const labels = screen.getByRole('list', { name: 'Lemon pasta labels' });
    expect(within(labels).getByText('Quick')).toBeInTheDocument();
    expect(within(labels).getByText('Vegetarian')).toBeInTheDocument();
  });

  it('shows an empty state when there are no recipes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));

    renderRecipeList();

    expect(await screen.findByText('No recipes saved')).toBeInTheDocument();
    expect(screen.getByText(/organize it with labels/i)).toBeInTheDocument();
  });
});
