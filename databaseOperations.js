// databaseOperations.js

import database from './database.js';

export async function getExercisesWithFilters(filters) {
  return await database.getExercisesWithFilters(filters);
}

export async function updateExerciseCategory(exerciseId, categoryId) {
  try {
    const exercise = await database.get('exercises', exerciseId);
    if (!exercise) {
      console.error(`Exercise with id ${exerciseId} not found`);
      return;
    }
    exercise.categoryId = categoryId;
    await database.put('exercises', exercise);
    console.log(`Updated exercise ${exercise.name} with category ID ${categoryId}`);
  } catch (error) {
    console.error(`Error updating exercise ${exerciseId}:`, error);
  }
}

export async function batchUpdateExerciseCategories(updates) {
  for (const update of updates) {
    await updateExerciseCategory(update.exerciseId, update.categoryId);
  }
  console.log('Batch update completed');
}

export async function addNewExercise(exerciseData, categoryId, difficultyId, typeId, equipmentId) {
  const newExercise = {
    ...exerciseData,
    categoryId: categoryId,
    difficultyId: difficultyId,
    typeId: typeId,
    equipmentId: equipmentId
  };
  return await database.add('exercises', newExercise);
}

export async function getAllCategories() {
  return await database.getAll('exerciseCategories');
}

export async function getAllDifficulties() {
  return await database.getAll('exerciseDifficulties');
}

export async function getAllTypes() {
  return await database.getAll('exerciseTypes');
}

export async function getAllEquipments() {
  return await database.getAll('exerciseEquipments');
}

export async function getCategoryName(categoryId) {
  const category = await database.get('exerciseCategories', categoryId);
  return category ? category.name : 'Unknown Category';
}

export async function getDifficultyName(difficultyId) {
  const difficulty = await database.get('exerciseDifficulties', difficultyId);
  return difficulty ? difficulty.name : 'Unknown Difficulty';
}

export async function getTypeName(typeId) {
  const type = await database.get('exerciseTypes', typeId);
  return type ? type.name : 'Unknown Type';
}

export async function getEquipmentName(equipmentId) {
  const equipment = await database.get('exerciseEquipments', equipmentId);
  return equipment ? equipment.name : 'Unknown Equipment';
}

