import { Exercise } from '../types';

const EXERCISES_STORAGE_KEY = 'epic_exercises';

export const saveExercisesToLocalStorage = (exercises: Exercise[]): void => {
  localStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(exercises));
};

export const loadExercisesFromLocalStorage = (): Exercise[] => {
  const storedExercises = localStorage.getItem(EXERCISES_STORAGE_KEY);
  return storedExercises ? JSON.parse(storedExercises) : [];
};

export const clearExercisesFromLocalStorage = (): void => {
  localStorage.removeItem(EXERCISES_STORAGE_KEY);
};
