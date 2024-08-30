// databaseOperations.js

import database from './database.js';

export async function getExercisesWithFilters(filters) {
    console.log('getExercisesWithFilters called with filters:', filters);
    try {
        const allExercises = await database.getAll('exercises');
        console.log(`Retrieved ${allExercises.length} exercises from database`);
        
        const filteredExercises = allExercises.filter(exercise => {
            for (let key in filters) {
                if (filters[key] && exercise[key] != filters[key]) {
                    return false;
                }
            }
            return true;
        });
        
        console.log(`Filtered to ${filteredExercises.length} exercises`);
        return filteredExercises;
    } catch (error) {
        console.error('Error in getExercisesWithFilters:', error);
        throw error;
    }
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

/*export async function addNewExercise(exerciseData, categoryId, difficultyId, typeId, equipmentId) {
  const newExercise = {
    ...exerciseData,
    categoryId: categoryId,
    difficultyId: difficultyId,
    typeId: typeId,
    equipmentId: equipmentId
  };
  return await database.add('exercises', newExercise);
}*/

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
            return await database.put('exercises', exerciseData);
        } else {
            return await database.add('exercises', exerciseData);
        }
    } catch (error) {
        console.error("Error in addNewExercise:", error);
        throw error;
    }
}

export async function getAllExercises() {
    return await database.getAll('exercises');
}

export async function updateExercise(exerciseData) {
    return await database.put('exercises', exerciseData);
}

export async function deleteExercise(id) {
    return await database.delete('exercises', id);
}

