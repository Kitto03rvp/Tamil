export interface Ingredient {
  name: string;
  qty: number;
  unit: string;
}

export interface RecipeStep {
  text: string;
  minutes: number;
  doneness: string;
}

export interface Recipe {
  id: number;
  name: string;
  category: string;
  emoji: string;
  basePeople: number;
  whenToEat: string;
  ingredients: Ingredient[];
  steps: RecipeStep[];
}

export interface ActiveTimer {
  recipeId: number;
  recipeName: string;
  stepIndex: number;
  totalSeconds: number;
  remainingSeconds: number;
  endsAt: number;
  running: boolean;
  done: boolean;
}

export type ThemeMode = 'system' | 'light' | 'dark';

export type AppTab = 'recipes' | 'favorites' | 'app';
