// databaseOperations.js

import database from './database.js';

export async function updateExerciseCategory(exerciseId, categoryId) {
  try {
    const exercise = await database.get('exercises', exerciseId);
    if (!exercise) {
      console.error(`Exercise with id ${exerciseId} not found`);
      return;
    }
    exercise.categoryId = categoryId;
    await database.put('exercises', exercise, exerciseId);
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

export async function addNewExercise(exerciseData) {
    console.log("Adding new exercise:", exerciseData);
    try {
        // Check if an exercise with the same name already exists
        const existingExercise = await database.dbOperation('exercises', 'readonly', store => 
            store.index('name').get(exerciseData.name)
        );

        if (existingExercise) {
            console.log(`Exercise with name "${exerciseData.name}" already exists. Updating instead of adding.`);
            exerciseData.id = existingExercise.id; // Ensure we update the existing exercise
            return await database.put('exercises', exerciseData, exerciseData.id);
        } else {
            return await database.add('exercises', exerciseData);
        }
    } catch (error) {
        console.error("Error in addNewExercise:", error);
        throw error;
    }
}

export async function updateExercise(exerciseData) {
    console.log("Updating exercise:", exerciseData);
    try {
        const result = await database.put('exercises', exerciseData);
        console.log("Exercise updated successfully:", result);
        return result;
    } catch (error) {
        console.error("Error in updateExercise:", error);
        throw error;
    }
}

export async function getAllExercises() {
    return await database.getAll('exercises');
}

export async function deleteExercise(id) {
    console.log(`Attempting to delete exercise with id: ${id} from database`);
    const result = await database.delete('exercises', id);
    console.log(`Delete operation result:`, result);
    return result;
}

