// dataManagement.js

import { batchUpdateExerciseCategories, getAllCategories } from './databaseOperations.js';
import database from './database.js';

export async function populateInitialData() {
  try {
    const isInitialized = await database.get('appSettings', 'initialized');
    if (isInitialized) {
      console.log('App already initialized, skipping initial data population');
      return;
    }

    // Categories
    const categories = ['Calisthenics', 'Weightlifting', 'Cardio', 'Yoga', 'Pilates'];
    for (const category of categories) {
      await database.add('exerciseCategories', { name: category });
    }

    // Difficulties
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    for (const difficulty of difficulties) {
      await database.add('exerciseDifficulties', { name: difficulty });
    }

    // Types
    const types = ['Strength', 'Endurance', 'Flexibility', 'Balance'];
    for (const type of types) {
      await database.add('exerciseTypes', { name: type });
    }

    // Equipment
    const equipment = ['None', 'Dumbbells', 'Barbell', 'Resistance Bands', 'Yoga Mat', 'Pull-up Bar'];
    for (const item of equipment) {
      await database.add('exerciseEquipments', { name: item });
    }

    // Exercises
    const exercises = [
      { name: 'Push-ups', categoryId: 1, difficultyId: 2, typeId: 1, equipmentId: 1 },
      { name: 'Squats', categoryId: 1, difficultyId: 1, typeId: 1, equipmentId: 1 },
      { name: 'Bench Press', categoryId: 2, difficultyId: 2, typeId: 1, equipmentId: 3 },
      { name: 'Yoga Sun Salutation', categoryId: 4, difficultyId: 1, typeId: 3, equipmentId: 5 },
      { name: 'Running', categoryId: 3, difficultyId: 2, typeId: 2, equipmentId: 1 },
      { name: 'Pilates Hundred', categoryId: 5, difficultyId: 2, typeId: 2, equipmentId: 1 },
      { name: 'Pull-ups', categoryId: 1, difficultyId: 3, typeId: 1, equipmentId: 6 },
      { name: 'Deadlifts', categoryId: 2, difficultyId: 3, typeId: 1, equipmentId: 3 },
      { name: 'Jumping Jacks', categoryId: 3, difficultyId: 1, typeId: 2, equipmentId: 1 },
      { name: 'Plank', categoryId: 1, difficultyId: 1, typeId: 1, equipmentId: 1 },
      { name: 'Dumbbell Rows', categoryId: 2, difficultyId: 2, typeId: 1, equipmentId: 2 },
      { name: 'Downward Dog', categoryId: 4, difficultyId: 1, typeId: 3, equipmentId: 5 },
      { name: 'Burpees', categoryId: 3, difficultyId: 3, typeId: 2, equipmentId: 1 },
      { name: 'Pilates Roll-up', categoryId: 5, difficultyId: 2, typeId: 3, equipmentId: 1 },
      { name: 'Dips', categoryId: 1, difficultyId: 2, typeId: 1, equipmentId: 1 }
    ];

    for (const exercise of exercises) {
      await database.add('exercises', exercise);
    }

    await database.put('appSettings', true, 'initialized');
    console.log('Initial data population completed');
  } catch (error) {
    console.error('Error populating initial data:', error);
  }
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
