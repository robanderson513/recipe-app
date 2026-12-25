import type { ChangeEventHandler } from 'react';
import Button from '@ui/Button';
import { Dropdown, Input, MultiSelect, RepeatableField, TextArea, type MultiSelectOption } from '@form';
import './recipe-detail-form.css';

type MeasurementSystem = 'metric' | 'imperial';

export type RecipeFormState = {
  name: string;
  description: string;
  measurementSystem: MeasurementSystem;
  labelIds: string[];
  ingredients: string[];
  steps: string[];
};

type RecipeDetailFormProps = {
  formState: RecipeFormState;
  isSubmitting: boolean;
  submitError: string;
  labelOptions: MultiSelectOption[];
  labelMessage?: string;
  onCreateLabel: (name: string) => void;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onLabelsChange: (labelIds: string[]) => void;
  onListChange: (fieldName: 'ingredients' | 'steps', nextValues: string[]) => void;
  onCancel: () => void;
};

function RecipeDetailForm({
  formState,
  isSubmitting,
  submitError,
  labelOptions,
  labelMessage,
  onCreateLabel,
  onInputChange,
  onLabelsChange,
  onListChange,
  onCancel
}: RecipeDetailFormProps) {
  return (
    <>
      <div className="recipe-detail-fields">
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

        <MultiSelect
          label="Labels"
          name="labelIds"
          options={labelOptions}
          selectedIds={formState.labelIds}
          message={labelMessage}
          placeholder="Search or create a label..."
          onChange={onLabelsChange}
          onCreate={onCreateLabel}
        />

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
      </div>

      <div className="recipe-detail-actions">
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
