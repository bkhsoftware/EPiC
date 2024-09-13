// dataManagement.js

import { batchUpdateExerciseCategories, getAllCategories, getAllExercises } from './databaseOperations.js';
import database from './database.js';

export async function populateInitialData() {
  try {
    console.log('Starting populateInitialData');

/*    const isInitialized = localStorage.getItem('databaseInitialized') === 'true';
    console.log('Initialized status:', isInitialized);

    if (isInitialized) {
      console.log('Database already initialized');
      return;
    }*/

    await clearAllData();
    console.log('All data cleared');

    // Categories
    const categories = ['Calisthenics', 'Weightlifting', 'Cardio', 'Yoga', 'Pilates'];
    const categoryIds = await addUniqueItems('exerciseCategories', categories);
    console.log('Categories added:', categoryIds);

    // Difficulties
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    const difficultyIds = await addUniqueItems('exerciseDifficulties', difficulties);
    console.log('Difficulties added:', difficultyIds);

    // Types
    const types = ['Strength', 'Endurance', 'Flexibility', 'Balance'];
    const typeIds = await addUniqueItems('exerciseTypes', types);
    console.log('Types added:', typeIds);

    // Equipment
    const equipment = ['None', 'Dumbbells', 'Barbell', 'Resistance Bands', 'Yoga Mat', 'Pull-up Bar'];
    const equipmentIds = await addUniqueItems('exerciseEquipments', equipment);
    console.log('Equipment added:', equipmentIds);

    // Exercises
    const exercises = [
      { name: 'Push-ups', category: 'Calisthenics', difficulty: 'Intermediate', type: 'Strength', equipment: 'None' },
      { name: 'Squats', category: 'Calisthenics', difficulty: 'Beginner', type: 'Strength', equipment: 'None' },
      { name: 'Bench Press', category: 'Weightlifting', difficulty: 'Intermediate', type: 'Strength', equipment: 'Barbell' },
      { name: 'Yoga Sun Salutation', category: 'Yoga', difficulty: 'Beginner', type: 'Flexibility', equipment: 'Yoga Mat' },
      { name: 'Running', category: 'Cardio', difficulty: 'Intermediate', type: 'Endurance', equipment: 'None' },
      { name: 'Pilates Hundred', category: 'Pilates', difficulty: 'Intermediate', type: 'Endurance', equipment: 'None' },
      { name: 'Pull-ups', category: 'Calisthenics', difficulty: 'Advanced', type: 'Strength', equipment: 'Pull-up Bar' },
      { name: 'Deadlifts', category: 'Weightlifting', difficulty: 'Advanced', type: 'Strength', equipment: 'Barbell' },
      { name: 'Jumping Jacks', category: 'Cardio', difficulty: 'Beginner', type: 'Endurance', equipment: 'None' },
      { name: 'Plank', category: 'Calisthenics', difficulty: 'Beginner', type: 'Strength', equipment: 'None' },
      { name: 'Dumbbell Rows', category: 'Weightlifting', difficulty: 'Intermediate', type: 'Strength', equipment: 'Dumbbells' },
      { name: 'Downward Dog', category: 'Yoga', difficulty: 'Beginner', type: 'Flexibility', equipment: 'Yoga Mat' },
      { name: 'Burpees', category: 'Cardio', difficulty: 'Advanced', type: 'Endurance', equipment: 'None' },
      { name: 'Pilates Roll-up', category: 'Pilates', difficulty: 'Intermediate', type: 'Flexibility', equipment: 'None' },
      { name: 'Dips', category: 'Calisthenics', difficulty: 'Intermediate', type: 'Strength', equipment: 'None' }
    ];

    try {
      for (const exercise of exercises) {
        await addUniqueExercise(exercise, categoryIds, difficultyIds, typeIds, equipmentIds);
      }
      console.log('Exercises added');
    } catch (error) {
      console.error('Error adding exercises:', error);
    }

    console.log('About to set initialized flag');
    localStorage.setItem('databaseInitialized', 'true');
    console.log('Initialized flag set');

    console.log('Initial data population completed');
  } catch (error) {
    console.error('Error populating initial data:', error);
    throw error;
  }
}

async function addUniqueItems(storeName, items) {
  const ids = {};
  for (const item of items) {
    let existingItem = await database.dbOperation(storeName, 'readonly', store => 
      store.index('name').get(item)
    );
    if (!existingItem) {
      try {
        const id = await database.add(storeName, { name: item });
        ids[item] = id;
      } catch (error) {
        console.warn(`Failed to add ${item} to ${storeName}:`, error);
        existingItem = await database.dbOperation(storeName, 'readonly', store => 
          store.index('name').get(item)
        );
        if (existingItem) {
          ids[item] = existingItem.id;
        }
      }
    } else {
      ids[item] = existingItem.id;
    }
  }
  return ids;
}

async function addUniqueExercise(exercise, categoryIds, difficultyIds, typeIds, equipmentIds) {
  try {
    const exerciseData = {
      name: exercise.name,
      categoryId: categoryIds[exercise.category],
      difficultyId: difficultyIds[exercise.difficulty],
      typeId: typeIds[exercise.type],
      equipmentId: equipmentIds[exercise.equipment]
    };
    await database.add('exercises', exerciseData);
  } catch (error) {
    if (error.name === 'ConstraintError') {
      console.warn(`Exercise ${exercise.name} already exists. Skipping.`);
    } else {
      throw error;
    }
  }
}

async function clearAllData() {
  const stores = ['exerciseCategories', 'exerciseDifficulties', 'exerciseTypes', 'exerciseEquipments', 'exercises', 'appSettings'];
  for (const store of stores) {
    await database.dbOperation(store, 'readwrite', (objectStore) => objectStore.clear());
  }
  console.log('All data cleared');
}

export async function updateExerciseCategories(updates) {
  const categories = await getAllCategories();
  
  const formattedUpdates = updates.map(update => {
    const category = categories.find(c => c.name === update.categoryName);
    return { 
      exerciseId: update.exerciseId, 
      categoryId: category ? category.id : null 
    };
  });

  await batchUpdateExerciseCategories(formattedUpdates);
  console.log('Exercise categories updated');
}
