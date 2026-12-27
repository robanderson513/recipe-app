import { useState, type FormEvent } from 'react';
import Button from '@ui/Button';
import Dialog from '@ui/Dialog';
import { Input } from '@form';

type AddLabelDialogProps = {
  label?: { id: string; name: string };
  onCancel: () => void;
  onSubmit: (name: string) => Promise<void>;
};

function AddLabelDialog({ label, onCancel, onSubmit }: AddLabelDialogProps) {
  const [name, setName] = useState(label?.name ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(trimmedName);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save the label. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Dialog
        title={label == null ? 'Create a label' : 'Edit label'}
        size="small"
        onClose={onCancel}
        actions={
          <>
            <Button variant="secondary" onMouseDown={(event) => event.preventDefault()} onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || name.trim().length === 0}>
              {isSubmitting ? 'Saving...' : label == null ? 'Save label' : 'Save changes'}
            </Button>
          </>
        }
      >
        <Input
          label="Label name"
          name="name"
          value={name}
          maxLength={40}
          required
          autoFocus
          onChange={(event) => setName(event.target.value)}
        />
        {submitError && (
          <p className="recipe-detail-error" role="alert">
            {submitError}
          </p>
        )}
      </Dialog>
    </form>
  );
}

export default AddLabelDialog;
