import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useFetcher, useNavigate, type ActionFunctionArgs } from 'react-router-dom';
import { useUnsavedChanges } from '@hooks';
import { parseForm, text, textList } from '@utils';
import type { MultiSelectOption } from '@form';
import RecipeDetailForm, { type RecipeFormState } from '../components/RecipeDetailForm';

const createEmptyRecipeForm = (): RecipeFormState => ({
  name: '',
  description: '',
  measurementSystem: 'metric',
  labelIds: [],
  ingredients: [''],
  steps: ['']
});

export async function createRecipeAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const result = parseForm(formData, {
    name: text((value) => Boolean(value.trim())),
    description: text(),
    measurementSystem: text(),
    labelIds: textList(),
    ingredients: textList(),
    steps: textList()
  });

  if (!result.ok) {
    return result;
  }

  const { name, description, labelIds, measurementSystem, ingredients, steps } = result.data;
  const payload = {
    name: name.trim(),
    description: description.trim(),
    labelIds,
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
  const [labelOptions, setLabelOptions] = useState<MultiSelectOption[]>([]);
  const [labelMessage, setLabelMessage] = useState('');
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
    const loadLabels = async () => {
      try {
        const response = await fetch('/api/labels');
        if (!response.ok) {
          throw new Error('Unable to load labels. Please try again.');
        }

        const labels: { id: string; name: string }[] = await response.json();
        setLabelOptions(labels.map(({ id, name }) => ({ id, label: name })));
        setLabelMessage('');
      } catch (error) {
        setLabelMessage(error instanceof Error ? error.message : 'Unable to load labels. Please try again.');
      }
    };

    void loadLabels();
  }, []);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormState((currentState) => ({ ...currentState, [name]: value }));
  };

  const handleListChange = (fieldName: 'ingredients' | 'steps', nextValues: string[]) => {
    setFormState((currentState) => ({ ...currentState, [fieldName]: nextValues }));
  };

  const handleLabelsChange = (labelIds: string[]) => {
    setFormState((currentState) => ({ ...currentState, labelIds }));
  };

  const handleCreateLabel = (name: string) => {
    setLabelMessage('');

    void fetch('/api/labels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Unable to create the label. Please try again.');
        }

        const label: { id: string; name: string } = await response.json();
        const option = { id: label.id, label: label.name };
        setLabelOptions((currentOptions) => [...currentOptions, option]);
        setFormState((currentState) => ({
          ...currentState,
          labelIds: [...currentState.labelIds, option.id]
        }));
      })
      .catch((error: unknown) => {
        setLabelMessage(error instanceof Error ? error.message : 'Unable to create the label. Please try again.');
      });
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
          isSubmitting={fetcher.state !== 'idle'}
          submitError={fetcher.state === 'idle' ? (fetcher.data?.error ?? '') : ''}
          labelOptions={labelOptions}
          labelMessage={labelMessage}
          onCreateLabel={handleCreateLabel}
          onInputChange={handleInputChange}
          onLabelsChange={handleLabelsChange}
          onListChange={handleListChange}
          onCancel={() => navigate('/recipes')}
        />
      </fetcher.Form>
      {unsavedChangesDialog}
    </section>
  );
}

export default RecipeDetailPage;
