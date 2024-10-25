// src/services/exerciseService.ts

import { Exercise, FilterOptions } from '../types';
import getAllExercises from '../data/exercises';
import { getDataLayer } from './dataLayer';
import { loadExercisesFromLocalStorage, saveExercisesToLocalStorage } from '../utils/localStorage';

const dataLayer = getDataLayer();

// Initialize the exercise database
const initializeExercises = async () => {
  const storedExercises = loadExercisesFromLocalStorage();
  
  if (storedExercises.length === 0) {
    // Load from static data files
    const initialExercises = getAllExercises();
    saveExercisesToLocalStorage(initialExercises);
    
    // Also save to data layer
    for (const exercise of initialExercises) {
      await dataLayer.createExercise(exercise);
    }
    
    return initialExercises;
  }
  
  return storedExercises;
};

export const getExercises = async (): Promise<Exercise[]> => {
  let exercises = await dataLayer.searchExercises({});
  
  if (exercises.length === 0) {
    exercises = await initializeExercises();
  }
  
  return exercises;
};

export const addExercise = async (exercise: Exercise): Promise<Exercise> => {
  const newExercise = await dataLayer.createExercise(exercise);
  
  // Update localStorage as well
  const exercises = loadExercisesFromLocalStorage();
  exercises.push(newExercise);
  saveExercisesToLocalStorage(exercises);
  
  return newExercise;
};

export const updateExercise = async (id: string, exercise: Partial<Exercise>): Promise<Exercise> => {
  const updatedExercise = await dataLayer.updateExercise(id, exercise);
  
  // Update localStorage
  const exercises = loadExercisesFromLocalStorage();
  const index = exercises.findIndex(e => e.id === id);
  if (index !== -1) {
    exercises[index] = updatedExercise;
    saveExercisesToLocalStorage(exercises);
  }
  
  return updatedExercise;
};

export const deleteExercise = async (id: string): Promise<void> => {
  await dataLayer.deleteExercise(id);
  
  // Update localStorage
  const exercises = loadExercisesFromLocalStorage();
  const filtered = exercises.filter(e => e.id !== id);
  saveExercisesToLocalStorage(filtered);
};

export const getFilteredExercises = async (filters: FilterOptions): Promise<Exercise[]> => {
  const allExercises = await getExercises();
  
  return allExercises.filter(exercise => {
    if (filters.difficulty && exercise.difficulty !== filters.difficulty) return false;
    if (filters.primaryType && exercise.primaryType !== filters.primaryType) return false;
    if (filters.equipment && !filters.equipment.every(eq => exercise.requiredEquipment.includes(eq))) return false;
    // Add other filters as needed
    return true;
  });
};
