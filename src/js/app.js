import { setLanguage, translate, getCurrentLanguage } from './i18n.js';
import database from './database.js';
import { populateInitialData, updateExerciseCategories } from './dataManagement.js';
import { initUI } from './ui.js';
import { registerServiceWorker, setupServiceWorkerUpdates } from './serviceWorkerManager.js';

async function initApp() {
  try {
    await initDatabase();
    await initLanguage();
    initUI();
    registerServiceWorker();
    setupServiceWorkerUpdates();
  } catch (error) {
    console.error('Error initializing app:', error);
  }
}

async function initDatabase() {
  await database.open();
  const isInitialized = localStorage.getItem('databaseInitialized') === 'true';

  if (!isInitialized) {
    console.log('First run detected. Initializing app data...');
    await populateInitialData();
    await initializeCategories();
    localStorage.setItem('databaseInitialized', 'true');
  } else {
    console.log('App already initialized. Checking for updates...');
    // Uncomment the following line if you want to update categories on each app init
    // await updateExerciseCategories();
  }
}

async function initLanguage() {
  setLanguage(getCurrentLanguage());
  setupLanguageSelector();
  updateUITranslations();
}

function setupLanguageSelector() {
  const languageSelect = document.getElementById('language-select');
  if (languageSelect) {
    languageSelect.value = getCurrentLanguage();
    languageSelect.addEventListener('change', (event) => {
      setLanguage(event.target.value);
      updateUITranslations();
    });
  }
}

function updateUITranslations() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });
}

async function initializeCategories() {
  const categories = ['gym', 'yoga', 'calisthenics', 'cardio', 'pilates', 'hiit', 'gymnastics'];
  for (const category of categories) {
    await database.add('exerciseCategories', { name: translate(category) });
  }
}

export async function saveWorkout(workoutData) {
  await database.add('userWorkouts', {...workoutData, synced: false});
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    const registration = await navigator.serviceWorker.ready;
    await registration.sync.register('sync-new-workouts');
  }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  initApp().catch(error => console.error('Error in initApp:', error));
});
