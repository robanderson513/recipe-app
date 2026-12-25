import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@ui/Button';
import './recipe-list-page.css';

type Recipe = {
  id: string;
  name: string;
  description: string | null;
  labels: { id: string; name: string }[];
};

function RecipeListPage() {
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const response = await fetch('/api/recipes');
        if (!response.ok) {
          throw new Error('Unable to load your recipes. Please try again.');
        }

        setRecipes(await response.json());
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load your recipes. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadRecipes();
  }, []);

  return (
    <section className="recipe-list-page">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-2">
          <p className="overline">Your collection</p>
          <h1 className="text-display font-heading font-weight-emphasis">Saved recipes</h1>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="text-neutral" onClick={() => navigate('/labels')}>
            Manage labels
          </Button>
          <Button variant="secondary" aria-label="Add a new recipe" onClick={() => navigate('/recipes/new')}>
            Add recipe
          </Button>
        </div>
      </div>

      {isLoading ? (
        <p className="text-secondary">Loading your recipes...</p>
      ) : error ? (
        <p className="recipe-detail-error" role="alert">
          {error}
        </p>
      ) : recipes.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-4 border rounded-card bg-surface-subtle p-4 text-center"
          aria-live="polite"
        >
          <h2 className="text-title">No recipes saved</h2>
          <p className="text-secondary">Add your first recipe and organize it with labels.</p>
        </div>
      ) : (
        <ul className="recipe-list flex flex-col gap-3" aria-live="polite">
          {recipes.map((recipe) => (
            <li className="border rounded-card bg-surface-default p-4" key={recipe.id}>
              <div className="flex flex-col gap-2">
                <h2 className="text-title">{recipe.name}</h2>
                {recipe.description && <p className="text-secondary">{recipe.description}</p>}
                {recipe.labels.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label={`${recipe.name} labels`}>
                    {recipe.labels.map((label) => (
                      <li
                        className="rounded-pill bg-surface-subtle px-3 py-1 text-caption font-weight-strong"
                        key={label.id}
                      >
                        {label.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default RecipeListPage;
