// exerciseOperations.js
import { getState, setState } from './state.js';
import * as db from './databaseOperations.js';
import { updateUI } from './ui.js';
import { showError } from './utils.js';
import { setCache, getCache } from './cache.js';

let exercisesLoaded = false;

export async function getAllExercises() {
  const cachedExercises = getCache('allExercises');
  if (cachedExercises) {
    return cachedExercises;
  }
  
  const exercises = await db.getAllExercises();
  setCache('allExercises', exercises, 300000); // Cache for 5 minutes
  return exercises;
}

export async function loadExercises() {
  if (exercisesLoaded) return;
  try {
    const exercises = await db.getAllExercises();
    setState({ exercises });
    exercisesLoaded = true;
  } catch (error) {
    console.error('Failed to load exercises:', error);
    showError('Failed to load exercises. Please try again.');
  }
}

export async function addExercise(exerciseData) {
  try {
    await db.addNewExercise(exerciseData);
    setState({ exercises: await db.getAllExercises() });
    updateUI();
    /*showError('Exercise added successfully!');*/
  } catch (error) {
    console.error('Failed to add exercise:', error);
    showError('Failed to add exercise. Please try again.');
  }
}

export async function updateExercise(exerciseData) {
  try {
    await db.updateExercise(exerciseData);
    setState({ exercises: await db.getAllExercises() });
    updateUI();
    /*showError('Exercise updated successfully!');*/
  } catch (error) {
    console.error('Failed to update exercise:', error);
    showError('Failed to update exercise. Please try again.');
  }
}

export async function deleteExercise(id) {
    try {
        await db.deleteExercise(id);
        setState({ exercises: await db.getAllExercises() });
        updateUI();
    } catch (error) {
        console.error('Failed to delete exercise:', error);
        showError('Failed to delete exercise. Please try again.');
    }
}

export function filterExercises() {
  const { exercises, filters } = getState();
  const filteredExercises = exercises.filter(exercise => {
    return Object.entries(filters).every(([key, value]) => {
      if (!value) return true; // If no filter value, include all
      return exercise[key] == value; // Use == for type coercion
    });
  });
  setState({ filteredExercises });
  updateUI();
}

export async function loadCategories() {
  try {
    const categories = await db.getAllCategories();
    setState({ categories });
  } catch (error) {
    console.error('Failed to load categories:', error);
    showError('Failed to load categories. Please try again.');
  }
}

export async function loadDifficulties() {
  try {
    const difficulties = await db.getAllDifficulties();
    setState({ difficulties });
  } catch (error) {
    console.error('Failed to load difficulties:', error);
    showError('Failed to load difficulties. Please try again.');
  }
}

export async function loadTypes() {
  try {
    const types = await db.getAllTypes();
    setState({ types });
  } catch (error) {
    console.error('Failed to load types:', error);
    showError('Failed to load types. Please try again.');
  }
}

export async function loadEquipments() {
  try {
    const equipments = await db.getAllEquipments();
    setState({ equipments });
  } catch (error) {
    console.error('Failed to load equipments:', error);
    showError('Failed to load equipments. Please try again.');
  }
}

export async function loadAllData() {
  if (!exercisesLoaded) {
    await loadExercises();
  }
  await Promise.all([
    loadCategories(),
    loadDifficulties(),
    loadTypes(),
    loadEquipments()
  ]);
}
