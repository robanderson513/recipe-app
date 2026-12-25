import type { ChangeEventHandler } from 'react';
import Button from '@ui/Button';
import { Dropdown, Input, RepeatableField, TextArea } from '@form';
import './recipe-detail-form.css';

type MeasurementSystem = 'metric' | 'imperial';

export type RecipeFormState = {
  name: string;
  description: string;
  measurementSystem: MeasurementSystem;
  ingredients: string[];
  steps: string[];
};

type RecipeDetailFormProps = {
  formState: RecipeFormState;
  isSubmitting: boolean;
  submitError: string;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onListChange: (fieldName: 'ingredients' | 'steps', nextValues: string[]) => void;
  onCancel: () => void;
};

function RecipeDetailForm({
  formState,
  isSubmitting,
  submitError,
  onInputChange,
  onListChange,
  onCancel
}: RecipeDetailFormProps) {
  return (
    <>
      <div className="field-group">
        <div className="field-row">
          <Input
            label="Recipe name"
            name="name"
            value={formState.name}
            onChange={onInputChange}
            placeholder="Ex. Lemon herb chicken"
            required
          />

          <Dropdown
            label="Measurement system"
            name="measurementSystem"
            value={formState.measurementSystem}
            onChange={onInputChange}
            options={[
              { key: 'metric', value: 'Metric' },
              { key: 'imperial', value: 'Imperial' }
            ]}
          />
        </div>

        <TextArea
          label="Recipe description"
          name="description"
          value={formState.description}
          onChange={onInputChange}
          placeholder="Tell your future self what makes this recipe special."
        />
      </div>

      <p>Repeatable Multiselect Label here</p>

      <RepeatableField
        name="ingredients"
        label="Ingredients"
        addButtonText="Add ingredient"
        placeholder="Ex. 2 cups flour"
        values={formState.ingredients}
        onChange={(nextValues) => onListChange('ingredients', nextValues)}
      />

      <RepeatableField
        name="steps"
        label="Steps"
        addButtonText="Add step"
        placeholder="Ex. Preheat the oven to 180°C"
        values={formState.steps}
        onChange={(nextValues) => onListChange('steps', nextValues)}
      />

      {submitError && (
        <p className="recipe-detail-error" role="alert">
          {submitError}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save recipe'}
        </Button>
      </div>
    </>
  );
}

export default RecipeDetailForm;
