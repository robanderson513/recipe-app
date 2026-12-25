import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RecipeDetailPage, { createRecipeAction } from './RecipeDetailPage';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderRecipeDetailPage() {
  const router = createMemoryRouter(
    [
      { path: '/recipes/new', element: <RecipeDetailPage />, action: createRecipeAction },
      { path: '/recipes', element: <div>Recipes index</div> }
    ],
    { initialEntries: ['/recipes/new'] }
  );
  render(<RouterProvider router={router} />);
  return router;
}

function mockRequests(
  saveRecipe: () => Promise<{ ok: boolean }>,
  labels: { id: string; name: string }[] = [{ id: '67c5f3f2-f25d-44d3-a5e2-8ed9b1ef0f6e', name: 'Quick' }]
) {
  const fetchMock = vi.fn((url: string) => {
    if (url === '/api/labels') {
      return Promise.resolve({ ok: true, json: async () => labels });
    }
    if (url === '/api/recipes') {
      return saveRecipe();
    }
    throw new Error(`Unexpected request: ${url}`);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('RecipeDetailPage', () => {
  it('keeps form actions outside the scrollable fields', () => {
    mockRequests(async () => ({ ok: true }));
    renderRecipeDetailPage();

    const fields = document.querySelector('.recipe-detail-fields');
    const actions = document.querySelector('.recipe-detail-actions');

    expect(fields).toBeInTheDocument();
    expect(actions).toBeInTheDocument();
    expect(within(fields as HTMLElement).queryByRole('button', { name: /^cancel$/i })).not.toBeInTheDocument();
    expect(within(actions as HTMLElement).getByRole('button', { name: /^cancel$/i })).toBeInTheDocument();
  });

  it('submits the recipe and navigates to the list after saving', async () => {
    const fetchMock = mockRequests(async () => ({ ok: true }));
    renderRecipeDetailPage();

    fireEvent.change(screen.getByLabelText(/recipe name/i), { target: { value: ' Lemon pasta ' } });
    fireEvent.change(screen.getByLabelText(/recipe description/i), {
      target: { value: ' A bright pasta. ' }
    });
    fireEvent.focus(screen.getByRole('combobox', { name: /labels/i }));
    fireEvent.click(await screen.findByRole('option', { name: 'Quick' }));
    fireEvent.change(screen.getByRole('textbox', { name: /ingredients 1/i }), {
      target: { value: ' 200g spaghetti ' }
    });
    fireEvent.click(screen.getByRole('button', { name: /add ingredient/i }));
    fireEvent.change(screen.getByRole('textbox', { name: /ingredients 2/i }), { target: { value: 'lemon' } });
    fireEvent.change(screen.getByRole('textbox', { name: /steps 1/i }), {
      target: { value: ' Boil the pasta. ' }
    });
    fireEvent.click(screen.getByRole('button', { name: /save recipe/i }));

    expect(await screen.findByText('Recipes index')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Lemon pasta',
        description: 'A bright pasta.',
        labelIds: ['67c5f3f2-f25d-44d3-a5e2-8ed9b1ef0f6e'],
        measurementSystem: 'metric',
        ingredients: [{ name: '200g spaghetti' }, { name: 'lemon' }],
        steps: ['Boil the pasta.']
      })
    });
  });

  it('shows a validation error without sending an invalid recipe', async () => {
    const fetchMock = mockRequests(async () => ({ ok: true }));
    renderRecipeDetailPage();

    fireEvent.change(screen.getByLabelText(/recipe name/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /save recipe/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please check the form and try again.');
    expect(fetchMock).not.toHaveBeenCalledWith('/api/recipes', expect.anything());
  });

  it('keeps unsaved changes after a failed save', async () => {
    mockRequests(async () => ({ ok: false }));
    renderRecipeDetailPage();

    fireEvent.change(screen.getByLabelText(/recipe name/i), { target: { value: 'Fresh salad' } });
    fireEvent.click(screen.getByRole('button', { name: /save recipe/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to save the recipe');

    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(await screen.findByRole('dialog', { name: /unsaved changes/i })).toBeInTheDocument();
  });

  it('allows the user to stay or leave when there are unsaved changes', async () => {
    mockRequests(async () => ({ ok: true }));
    const router = renderRecipeDetailPage();

    fireEvent.change(screen.getByLabelText(/recipe name/i), { target: { value: 'Fresh salad' } });
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    const dialog = await screen.findByRole('dialog', { name: /unsaved changes/i });
    fireEvent.click(within(dialog).getByRole('button', { name: /^cancel$/i }));
    expect(router.state.location.pathname).toBe('/recipes/new');

    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: /^continue$/i }));
    expect(await screen.findByText('Recipes index')).toBeInTheDocument();
  });

  it('warns about edits made while a save is in progress', async () => {
    let finishSave: (response: { ok: boolean }) => void = () => {
      throw new Error('Save has not started');
    };
    mockRequests(() => new Promise((resolve) => (finishSave = resolve)));
    const router = renderRecipeDetailPage();

    fireEvent.change(screen.getByLabelText(/recipe name/i), { target: { value: 'Soup' } });
    fireEvent.click(screen.getByRole('button', { name: /save recipe/i }));
    await waitFor(() => expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled());
    fireEvent.change(screen.getByLabelText(/recipe name/i), { target: { value: 'New soup' } });
    finishSave({ ok: true });

    expect(await screen.findByRole('dialog', { name: /unsaved changes/i })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/recipes/new');
  });
});
