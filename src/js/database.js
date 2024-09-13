// database.js

const DB_NAME = 'EPiCDatabase';
const DB_VERSION = 2; // Increment this when making schema changes

class Database {
  constructor() {
    this.db = null;
  }

  async open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.error('Database error:', event.target.error);
        reject('Error opening database');
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        console.log('Database opened successfully');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        this.createObjectStores(db);
      };
    });
  }

  async close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('Database closed');
    }
  }

  createObjectStores(db) {

    // App Settings
    if (!db.objectStoreNames.contains('appSettings')) {
      db.createObjectStore('appSettings');
    }

    // Users
    if (!db.objectStoreNames.contains('users')) {
      const usersStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
      usersStore.createIndex('username', 'username', { unique: true });
      usersStore.createIndex('email', 'email', { unique: true });
    }

    // Exercise Categories, Difficulties, Types and Equipments
    if (!db.objectStoreNames.contains('exerciseCategories')) {
      const categoryStore = db.createObjectStore('exerciseCategories', { keyPath: 'id', autoIncrement: true });
      categoryStore.createIndex('name', 'name', { unique: true });
    }

    if (!db.objectStoreNames.contains('exerciseDifficulties')) {
      const difficultiesStore = db.createObjectStore('exerciseDifficulties', { keyPath: 'id', autoIncrement: true });
      difficultiesStore.createIndex('name', 'name', { unique: true });
    }

    if (!db.objectStoreNames.contains('exerciseTypes')) {
      const typesStore = db.createObjectStore('exerciseTypes', { keyPath: 'id', autoIncrement: true });
      typesStore.createIndex('name', 'name', { unique: true });
    }

    if (!db.objectStoreNames.contains('exerciseEquipments')) {
      const equipmentsStore = db.createObjectStore('exerciseEquipments', { keyPath: 'id', autoIncrement: true });
      equipmentsStore.createIndex('name', 'name', { unique: true });
    }

    if (!db.objectStoreNames.contains('exercises')) {
      const exercisesStore = db.createObjectStore('exercises', { keyPath: 'id', autoIncrement: true });
      exercisesStore.createIndex('name', 'name', { unique: true }); // Add unique constraint
      exercisesStore.createIndex('categoryId', 'categoryId', { unique: false });
      exercisesStore.createIndex('difficultyId', 'difficultyId', { unique: false });
      exercisesStore.createIndex('typeId', 'typeId', { unique: false });
      exercisesStore.createIndex('equipmentId', 'equipmentId', { unique: false });
    }

    // Body Areas
    if (!db.objectStoreNames.contains('bodyAreas')) {
      db.createObjectStore('bodyAreas', { keyPath: 'id', autoIncrement: true });
    }

    // Equipment
    if (!db.objectStoreNames.contains('equipment')) {
      db.createObjectStore('equipment', { keyPath: 'id', autoIncrement: true });
    }

    // User Workouts
    if (!db.objectStoreNames.contains('userWorkouts')) {
      const userWorkoutsStore = db.createObjectStore('userWorkouts', { keyPath: 'id', autoIncrement: true });
      userWorkoutsStore.createIndex('userId', 'userId', { unique: false });
      userWorkoutsStore.createIndex('date', 'date', { unique: false });
    }

    // Workout Exercises
    if (!db.objectStoreNames.contains('workoutExercises')) {
      const workoutExercisesStore = db.createObjectStore('workoutExercises', { keyPath: 'id', autoIncrement: true });
      workoutExercisesStore.createIndex('workoutId', 'workoutId', { unique: false });
    }

    // User Preferences
    if (!db.objectStoreNames.contains('userPreferences')) {
      db.createObjectStore('userPreferences', { keyPath: 'userId' });
    }

    // Workout Templates
    if (!db.objectStoreNames.contains('workoutTemplates')) {
      db.createObjectStore('workoutTemplates', { keyPath: 'id', autoIncrement: true });
    }

    // Meals
    if (!db.objectStoreNames.contains('meals')) {
      const mealsStore = db.createObjectStore('meals', { keyPath: 'id', autoIncrement: true });
      mealsStore.createIndex('name', 'name', { unique: false });
    }

    // User Meals
    if (!db.objectStoreNames.contains('userMeals')) {
      const userMealsStore = db.createObjectStore('userMeals', { keyPath: 'id', autoIncrement: true });
      userMealsStore.createIndex('userId', 'userId', { unique: false });
      userMealsStore.createIndex('date', 'date', { unique: false });
    }

    // Nutrition Goals
    if (!db.objectStoreNames.contains('nutritionGoals')) {
      db.createObjectStore('nutritionGoals', { keyPath: 'userId' });
    }

    // Daily Logs
    if (!db.objectStoreNames.contains('dailyLogs')) {
      const dailyLogsStore = db.createObjectStore('dailyLogs', { keyPath: ['userId', 'date'] });
      dailyLogsStore.createIndex('userId', 'userId', { unique: false });
      dailyLogsStore.createIndex('date', 'date', { unique: false });
    }
  }

  // Helper method to perform a database operation
  async dbOperation(storeName, mode, operation) {
    if (!this.db) {
      await this.open();
    }
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = operation(store);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  // CRUD operations
  async add(storeName, data, key = null) {
    return this.dbOperation(storeName, 'readwrite', (store) => key ? store.add(data, key) : store.add(data));
  }

  async get(storeName, key) {
    return this.dbOperation(storeName, 'readonly', (store) => store.get(key));
  }

  async getAll(storeName) {
    return this.dbOperation(storeName, 'readonly', (store) => store.getAll());
  }

  async put(storeName, data, key = null) {
    return this.dbOperation(storeName, 'readwrite', (store) => key ? store.put(data, key) : store.put(data));
  }

  async delete(storeName, key) {
    return this.dbOperation(storeName, 'readwrite', (store) => store.delete(key));
  }

  // Special operations for appSettings
  async setAppSetting(key, value) {
    return this.put('appSettings', value, key);
  }

  async getAppSetting(key) {
    return this.get('appSettings', key);
  }

  async getExercisesWithFilters(filters) {
      console.log('database.getExercisesWithFilters called with filters:', filters);
      return this.dbOperation('exercises', 'readonly', (store) => {
          return new Promise((resolve, reject) => {
              let matches = [];
              let index = store.index('name');
              let request = index.openCursor();
              let count = 0;

              request.onerror = (event) => {
                  console.error('Error in cursor request:', event.target.error);
                  reject(event.target.error);
              };

              request.onsuccess = (event) => {
                  let cursor = event.target.result;
                  if (cursor) {
                      count++;
                      if (count % 100 === 0) {
                          console.log(`Processed ${count} exercises`);
                      }
                      let exercise = cursor.value;
                      let match = true;

                      for (let key in filters) {
                          if (filters[key] && exercise[key] != filters[key]) {
                              match = false;
                              break;
                          }
                      }

                      if (match) {
                          matches.push(exercise);
                      }
                      cursor.continue();
                  } else {
                      console.log(`Found ${matches.length} matching exercises out of ${count} total`);
                      resolve(matches);
                  }
              };
          });
      });
  }
}

const database = new Database();
export default database;
