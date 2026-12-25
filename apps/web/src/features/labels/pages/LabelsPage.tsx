import { useEffect, useState } from 'react';
import Button from '@ui/Button';
import Dialog from '@ui/Dialog';
import AddLabelDialog from '../components/AddLabelDialog';

type Label = {
  id: string;
  name: string;
};

function LabelsPage() {
  const [labels, setLabels] = useState<Label[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<Label | null>(null);
  const [deletingLabel, setDeletingLabel] = useState<Label | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadLabels = async () => {
      try {
        const response = await fetch('/api/labels');
        if (!response.ok) {
          throw new Error('Unable to load labels. Please try again.');
        }

        setLabels(await response.json());
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load labels. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadLabels();
  }, []);

  const handleCreateLabel = async (name: string) => {
    const response = await fetch('/api/labels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });

    if (!response.ok) {
      throw new Error('Unable to save the label. Please try again.');
    }

    const createdLabel: Label = await response.json();
    setLabels((currentLabels) => [createdLabel, ...currentLabels]);
    setIsAddDialogOpen(false);
  };

  const handleUpdateLabel = async (name: string) => {
    if (editingLabel == null) {
      return;
    }

    const response = await fetch(`/api/labels/${editingLabel.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });

    if (!response.ok) {
      throw new Error('Unable to update the label. Please try again.');
    }

    const updatedLabel: Label = await response.json();
    setLabels((currentLabels) => currentLabels.map((label) => (label.id === updatedLabel.id ? updatedLabel : label)));
    setEditingLabel(null);
  };

  const handleDeleteLabel = async () => {
    if (deletingLabel == null) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/labels/${deletingLabel.id}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Unable to delete the label. Please try again.');
      }

      setLabels((currentLabels) => currentLabels.filter((label) => label.id !== deletingLabel.id));
      setDeletingLabel(null);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete the label. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="overline">Recipe organization</p>
          <h1 className="text-display font-heading font-weight-emphasis">Manage labels</h1>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>Add label</Button>
      </div>
      {isLoading ? (
        <p className="text-secondary">Loading labels...</p>
      ) : error ? (
        <p className="recipe-detail-error" role="alert">
          {error}
        </p>
      ) : labels.length === 0 ? (
        <p className="text-secondary">No labels created yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {labels.map((label) => (
            <li
              className="flex items-center justify-between gap-4 border rounded-control bg-surface-default p-3"
              key={label.id}
            >
              <span>{label.name}</span>
              <div className="flex gap-2">
                <Button variant="text-neutral" onClick={() => setEditingLabel(label)}>
                  Edit
                </Button>
                <Button variant="text-neutral" destructive onClick={() => setDeletingLabel(label)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {isAddDialogOpen && <AddLabelDialog onCancel={() => setIsAddDialogOpen(false)} onSubmit={handleCreateLabel} />}
      {editingLabel != null && (
        <AddLabelDialog label={editingLabel} onCancel={() => setEditingLabel(null)} onSubmit={handleUpdateLabel} />
      )}
      {deletingLabel != null && (
        <Dialog
          title="Delete label"
          size="small"
          onClose={() => setDeletingLabel(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setDeletingLabel(null)}>
                Cancel
              </Button>
              <Button destructive onClick={() => void handleDeleteLabel()} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete label'}
              </Button>
            </>
          }
        >
          <p>
            Delete "{deletingLabel.name}"? It will be removed from every recipe, but the recipes themselves will not be
            deleted.
          </p>
        </Dialog>
      )}
    </section>
  );
}

export default LabelsPage;
