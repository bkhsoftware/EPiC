// src/services/exerciseService.ts

import { Exercise } from '../types/Exercise';
import { getDataLayer } from './dataLayer';

const dataLayer = getDataLayer();

export const getExercises = async (): Promise<Exercise[]> => {
  return dataLayer.getExercises();
};

export const addExercise = async (exercise: Exercise): Promise<Exercise> => {
  return dataLayer.addExercise(exercise);
};

export const updateExercise = async (id: string, exercise: Exercise): Promise<Exercise> => {
  return dataLayer.updateExercise(id, exercise);
};

export const deleteExercise = async (id: string): Promise<void> => {
  return dataLayer.deleteExercise(id);
};

export const getFilteredExercises = async (filters: any): Promise<Exercise[]> => {
  const exercises = await getExercises();
  // Implement filtering logic here
  return exercises.filter(exercise => {
    // Add your filtering conditions here
    return true; // Replace with actual filtering logic
  });
};
