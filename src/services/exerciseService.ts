// src/services/exerciseService.ts

import { Exercise, FilterOptions } from '../types';
import getAllExercises from '../data/exercises';
import { getDataLayer } from './dataLayer';
import { loadExercisesFromLocalStorage, saveExercisesToLocalStorage } from '../utils/localStorage';
import { dbService } from './IndexedDBService';

const dataLayer = getDataLayer();

// Helper to generate a unique key for an exercise
const getExerciseKey = (exercise: Exercise): string => {
  return `${exercise.name}-${exercise.discipline}-${exercise.primaryType}`.toLowerCase();
};

// Initialize and sync the exercise database
const initializeAndSyncExercises = async (): Promise<Exercise[]> => {
  console.log('Initializing and syncing exercises...');
  
  // Get exercises from all sources
  const staticExercises = getAllExercises();
  const storedExercises = loadExercisesFromLocalStorage();
  await dbService.initialize();
  const dbExercises = await dbService.getAll<Exercise>('exercises');
  
  console.log('Exercise counts:', {
    static: staticExercises.length,
    localStorage: storedExercises.length,
    indexedDB: dbExercises.length
  });

  // Create a map of existing exercises using a composite key
  const existingExercises = new Map<string, Exercise>();
  dbExercises.forEach(exercise => {
    existingExercises.set(getExerciseKey(exercise), exercise);
  });
  storedExercises.forEach(exercise => {
    existingExercises.set(getExerciseKey(exercise), exercise);
  });

  // Add all static exercises, preserving existing ones with the same key
  staticExercises.forEach(exercise => {
    const key = getExerciseKey(exercise);
    if (!existingExercises.has(key)) {
      existingExercises.set(key, exercise);
    }
  });

  const mergedExercises = Array.from(existingExercises.values());
  console.log('Merged exercise count:', mergedExercises.length);

  // Update all storage locations with merged data
  try {
    // Update IndexedDB
    await dbService.clear('exercises');
    for (const exercise of mergedExercises) {
      await dbService.put('exercises', exercise);
    }
    
    // Update localStorage
    saveExercisesToLocalStorage(mergedExercises);
    
    console.log('Successfully synchronized exercise data');
  } catch (error) {
    console.error('Error synchronizing exercise data:', error);
  }

  return mergedExercises;
};

export const getExercises = async (): Promise<Exercise[]> => {
  try {
    // Always sync on getExercises to ensure we have the latest data
    const exercises = await initializeAndSyncExercises();
    return exercises;
  } catch (error) {
    console.error('Error getting exercises:', error);
    // Fallback to static data if sync fails
    return getAllExercises();
  }
};

export const addExercise = async (exercise: Exercise): Promise<Exercise> => {
  try {
    // Add to IndexedDB
    await dbService.put('exercises', exercise);
    
    // Update localStorage
    const exercises = loadExercisesFromLocalStorage();
    exercises.push(exercise);
    saveExercisesToLocalStorage(exercises);
    
    return exercise;
  } catch (error) {
    console.error('Error adding exercise:', error);
    throw error;
  }
};

export const updateExercise = async (id: string, exercise: Partial<Exercise>): Promise<Exercise> => {
  try {
    const updatedExercise = { ...exercise, id } as Exercise;
    
    // Update IndexedDB
    await dbService.put('exercises', updatedExercise);
    
    // Update localStorage
    const exercises = loadExercisesFromLocalStorage();
    const index = exercises.findIndex(e => e.id === id);
    if (index !== -1) {
      exercises[index] = updatedExercise;
      saveExercisesToLocalStorage(exercises);
    }
    
    return updatedExercise;
  } catch (error) {
    console.error('Error updating exercise:', error);
    throw error;
  }
};

export const deleteExercise = async (id: string): Promise<void> => {
  try {
    // Delete from IndexedDB
    await dbService.delete('exercises', id);
    
    // Update localStorage
    const exercises = loadExercisesFromLocalStorage();
    const filtered = exercises.filter(e => e.id !== id);
    saveExercisesToLocalStorage(filtered);
  } catch (error) {
    console.error('Error deleting exercise:', error);
    throw error;
  }
};

export const getFilteredExercises = async (filters: FilterOptions): Promise<Exercise[]> => {
  const allExercises = await getExercises();
  
  return allExercises.filter(exercise => {
    if (filters.difficulty && exercise.difficulty !== filters.difficulty) return false;
    if (filters.primaryType && exercise.primaryType !== filters.primaryType) return false;
    if (filters.equipment && !filters.equipment.every(eq => exercise.requiredEquipment.includes(eq))) return false;
    if (filters.discipline && exercise.discipline !== filters.discipline) return false;
    if (filters.primaryMuscleGroup && exercise.primaryMuscleGroup !== filters.primaryMuscleGroup) return false;
    return true;
  });
};
