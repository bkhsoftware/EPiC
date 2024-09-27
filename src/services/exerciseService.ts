// src/services/exerciseService.ts

import { Exercise, NewExercise } from '../types/Exercise';
import { getDataLayer } from './dataLayer';

const dataLayer = getDataLayer();

export const getExercises = async (): Promise<Exercise[]> => {
  return dataLayer.searchExercises({});
};

export const addExercise = async (exercise: NewExercise): Promise<Exercise> => {
  return dataLayer.createExercise(exercise);
};

export const updateExercise = async (id: string, exercise: Partial<Exercise>): Promise<Exercise> => {
  return dataLayer.updateExercise(id, exercise);
};

export const deleteExercise = async (id: string): Promise<void> => {
  return dataLayer.deleteExercise(id);
};

export const getFilteredExercises = async (filters: Partial<Exercise>): Promise<Exercise[]> => {
  return dataLayer.searchExercises(filters);
};

export const getExerciseById = async (id: string): Promise<Exercise | null> => {
  return dataLayer.getExercise(id);
};
