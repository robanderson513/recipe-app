import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useFetcher, useNavigate, type ActionFunctionArgs } from 'react-router-dom';
import { useUnsavedChanges } from '@hooks';
import { parseForm, text, textList } from '@utils';
import RecipeDetailForm, { type RecipeFormState, type RecipeGroup } from '../components/RecipeDetailForm';

const DEFAULT_GROUPS: RecipeGroup[] = [
  { id: 'favorites', name: 'Favorites' },
  { id: 'weeknight', name: 'Weeknight dinners' },
  { id: 'desserts', name: 'Desserts' }
];

const createEmptyRecipeForm = (): RecipeFormState => ({
  name: '',
  description: '',
  groupId: '',
  measurementSystem: 'metric',
  ingredients: [''],
  steps: ['']
});

export async function createRecipeAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const result = parseForm(formData, {
    name: text((value) => Boolean(value.trim())),
    description: text(),
    groupId: text(),
    measurementSystem: text(),
    ingredients: textList(),
    steps: textList()
  });

  if (!result.ok) {
    return result;
  }

  const { name, description, groupId, measurementSystem, ingredients, steps } = result.data;
  const payload = {
    name: name.trim(),
    description: description.trim(),
    groupId: groupId || null,
    measurementSystem,
    ingredients: ingredients.map((ingredient) => ({ name: ingredient.trim() })).filter(Boolean),
    steps: steps.map((step) => step.trim()).filter(Boolean)
  };

  try {
    const response = await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Unable to save the recipe. Please try again.');
    }

    return { ok: true, error: '' };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Unable to save the recipe. Please try again.'
    };
  }
}

function RecipeDetailPage() {
  const navigate = useNavigate();
  const fetcher = useFetcher<typeof createRecipeAction>();
  const [initialFormState, setInitialFormState] = useState(createEmptyRecipeForm);
  const [formState, setFormState] = useState<RecipeFormState>(initialFormState);
  const [recipeGroups, setRecipeGroups] = useState(DEFAULT_GROUPS);
  const [navigateAfterSave, setNavigateAfterSave] = useState(false);
  const submittedForm = useRef<RecipeFormState | null>(null);
  const isDirty = JSON.stringify(formState) !== JSON.stringify(initialFormState);

  const unsavedChangesDialog = useUnsavedChanges(isDirty);

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data?.ok && submittedForm.current) {
      setInitialFormState(submittedForm.current);
      submittedForm.current = null;
      setNavigateAfterSave(true);
    }
  }, [fetcher.data, fetcher.state]);

  useEffect(() => {
    if (navigateAfterSave) {
      setNavigateAfterSave(false);
      navigate('/recipes');
    }
  }, [navigate, navigateAfterSave]);

  useEffect(() => {
    const loadGroups = async () => {
      try {
        const response = await fetch('/api/recipe-groups');
        if (!response.ok) {
          return;
        }

        const groups = await response.json();
        if (Array.isArray(groups) && groups.length > 0) {
          setRecipeGroups(
            groups.map((group: { id?: string; name?: string }) => ({
              id: String(group.id ?? group.name ?? ''),
              name: String(group.name ?? 'Untitled group')
            }))
          );
        }
      } catch {
        // Fall back to the default recipe groups when the API is unavailable.
      }
    };

    void loadGroups();
  }, []);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormState((currentState) => ({ ...currentState, [name]: value }));
  };

  const handleListChange = (fieldName: 'ingredients' | 'steps', nextValues: string[]) => {
    setFormState((currentState) => ({ ...currentState, [fieldName]: nextValues }));
  };

  const handleSubmit = () => {
    submittedForm.current = formState;
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-2">
          <p className="overline">Create</p>
          <h1 className="text-display font-heading font-weight-emphasis">Recipe detail</h1>
        </div>
      </div>

      <fetcher.Form className="recipe-detail-form flex flex-col gap-8" method="post" onSubmit={handleSubmit}>
        <RecipeDetailForm
          formState={formState}
          recipeGroups={recipeGroups}
          isSubmitting={fetcher.state !== 'idle'}
          submitError={fetcher.state === 'idle' ? (fetcher.data?.error ?? '') : ''}
          onInputChange={handleInputChange}
          onListChange={handleListChange}
          onCancel={() => navigate('/recipes')}
        />
      </fetcher.Form>
      {unsavedChangesDialog}
    </section>
  );
}

export default RecipeDetailPage;
