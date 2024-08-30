// dataManagement.js

import { batchUpdateExerciseCategories, getAllCategories, getAllExercises } from './databaseOperations.js';
import database from './database.js';

export async function populateInitialData() {
  try {
    console.log('Starting populateInitialData');
    
    const isInitialized = await database.getAppSetting('initialized');
    console.log('Initialized status:', isInitialized);
    
    if (isInitialized) {
      console.log('Database already initialized');
      return;
    }

    const databaseJustCleared = localStorage.getItem('databaseJustCleared') === 'true';
    if (databaseJustCleared) {
      console.log('Database was just cleared, skipping population');
      return;
    }

//    await clearAllData();
//    console.log('All data cleared');

    // Categories
    const categories = ['Calisthenics', 'Weightlifting', 'Cardio', 'Yoga', 'Pilates'];
    const categoryIds = {};
    for (const category of categories) {
      const existingCategory = await database.dbOperation('exerciseCategories', 'readonly', store => 
        store.index('name').get(category)
      );
      if (!existingCategory) {
        const id = await database.add('exerciseCategories', { name: category });
        categoryIds[category] = id;
      } else {
        categoryIds[category] = existingCategory.id;
      }
    }
    console.log('Categories added:', categoryIds);

    // Difficulties
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    const difficultyIds = {};
    for (const difficulty of difficulties) {
      const existingDifficulty = await database.dbOperation('exerciseDifficulties', 'readonly', store => 
        store.index('name').get(difficulty)
      );
      if (!existingDifficulty) {
        const id = await database.add('exerciseDifficulties', { name: difficulty });
        difficultyIds[difficulty] = id;
      } else {
        difficultyIds[difficulty] = existingDifficulty.id;
      }
    }
    console.log('Difficulties added:', difficultyIds);

    // Types
    const types = ['Strength', 'Endurance', 'Flexibility', 'Balance'];
    const typeIds = {};
    for (const type of types) {
      const existingType = await database.dbOperation('exerciseTypes', 'readonly', store => 
        store.index('name').get(type)
      );
      if (!existingType) {
        const id = await database.add('exerciseTypes', { name: type });
        typeIds[type] = id;
      } else {
        typeIds[type] = existingType.id;
      }
    }
    console.log('Types added:', typeIds);

    // Equipment
    const equipment = ['None', 'Dumbbells', 'Barbell', 'Resistance Bands', 'Yoga Mat', 'Pull-up Bar'];
    const equipmentIds = {};
    for (const item of equipment) {
      const existingEquipment = await database.dbOperation('exerciseEquipments', 'readonly', store => 
        store.index('name').get(item)
      );
      if (!existingEquipment) {
        const id = await database.add('exerciseEquipments', { name: item });
        equipmentIds[item] = id;
      } else {
        equipmentIds[item] = existingEquipment.id;
      }
    }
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

    const existingExercises = await getAllExercises();
    const existingExerciseNames = new Set(existingExercises.map(e => e.name));

    for (const exercise of exercises) {
      if (!existingExerciseNames.has(exercise.name)) {
        const exerciseData = {
          name: exercise.name,
          categoryId: categoryIds[exercise.category],
          difficultyId: difficultyIds[exercise.difficulty],
          typeId: typeIds[exercise.type],
          equipmentId: equipmentIds[exercise.equipment]
        };
        await database.add('exercises', exerciseData);
      }
    }
    console.log('Exercises added');

    console.log('About to set initialized flag');
    await database.setAppSetting('initialized', true);
    console.log('Initialized flag set');

    console.log('Initial data population completed');
  } catch (error) {
    console.error('Error populating initial data:', error);
    throw error;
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
