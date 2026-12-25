import type { ReactNode } from 'react';
import type { ActionFunction } from 'react-router-dom';
import { IconName } from './consts/icons';
import HomePage from './features/home/pages/HomePage';
import LabelsPage from './features/labels/pages/LabelsPage';
import RecipeDetailPage, { createRecipeAction } from './features/recipes/pages/RecipeDetailPage';
import RecipeListPage from './features/recipes/pages/RecipeListPage';

type AppRoute = {
  path: string;
  element: ReactNode;
  action?: ActionFunction;
  backTo?: string;
  navigation?: {
    label: string;
    to: string;
    icon: IconName;
  };
};

export const APP_ROUTES: readonly AppRoute[] = [
  {
    path: '/',
    element: <HomePage />,
    navigation: { label: 'Home', to: '/', icon: IconName.Home }
  },
  {
    path: '/recipes',
    element: <RecipeListPage />,
    navigation: {
      label: 'My Recipes',
      to: '/recipes',
      icon: IconName.Recipes
    }
  },
  {
    path: '/recipes/new',
    element: <RecipeDetailPage />,
    action: createRecipeAction,
    backTo: '/recipes'
  },
  {
    path: '/labels',
    element: <LabelsPage />,
    backTo: '/recipes'
  }
];

export const NAVIGATION_LINKS = APP_ROUTES.flatMap((route) => (route.navigation ? [route.navigation] : []));
