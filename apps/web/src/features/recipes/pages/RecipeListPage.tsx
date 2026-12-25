import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@ui/Button';
import ExpansionPanel from '@ui/ExpansionPanel';
import './recipe-list-page.css';

type RecipeGroup = {
  id: string;
  name: string;
  recipes: string[];
};

const MOCK_RECIPE_GROUPS: RecipeGroup[] = [
  {
    id: 'favorites',
    name: 'Favorites',
    recipes: ['Lemon herb chicken', 'Crispy chickpea grain bowl']
  },
  {
    id: 'weeknight',
    name: 'Weeknight dinners',
    recipes: ['Creamy tomato pasta', 'Coconut curry soup']
  },
  {
    id: 'desserts',
    name: 'Desserts',
    recipes: ['Berry yogurt parfait']
  }
];

function RecipeListPage() {
  const navigate = useNavigate();
  const [recipeGroups, setRecipeGroups] = useState<RecipeGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRecipeGroups(MOCK_RECIPE_GROUPS);
      setIsLoading(false);
    }, 150);

    return () => window.clearTimeout(timer);
  }, []);

  const hasSavedRecipes = recipeGroups.some((group) => group.recipes.length > 0);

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
      ) : !hasSavedRecipes ? (
        <div
          className="flex flex-col items-center justify-center gap-4 border rounded-card bg-surface-subtle p-4 text-center"
          aria-live="polite"
        >
          <h2 className="text-title">No recipes saved</h2>
          <p className="text-secondary">
            Start collecting your favorite meals and organize them into groups as you go.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4" aria-live="polite">
          {recipeGroups.map((group) => {
            return (
              <ExpansionPanel
                key={group.id}
                title={group.name}
                headerAdornment={
                  <span className="inline-flex items-center justify-center rounded-pill p-2 bg-surface-subtle text-primary text-caption font-weight-strong">
                    {group.recipes.length}
                  </span>
                }
              >
                <ul className="flex flex-col gap-2 p-3">
                  {group.recipes.length > 0 ? (
                    group.recipes.map((recipe) => (
                      <li key={recipe} className="border rounded-control bg-surface-default p-3">
                        {recipe}
                      </li>
                    ))
                  ) : (
                    <li className="text-secondary py-2">No recipes in this group yet.</li>
                  )}
                </ul>
              </ExpansionPanel>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default RecipeListPage;
