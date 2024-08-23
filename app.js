// app.js
import { setLanguage, translate, getCurrentLanguage } from './i18n.js';
import database from './database.js';
import { populateInitialData } from './dataManagement.js';
import { updateExerciseCategories } from './dataManagement.js';
import { getAllCategories } from './databaseOperations.js';

async function checkIfFirstRun() {
  try {
    const appInitialized = await database.get('appSettings', 'appInitialized');
    if (appInitialized === undefined) {
      await database.put('appSettings', true, 'appInitialized');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking if first run:', error);
    return true;
  }
}

async function initApp() {
  await database.open();

  const isFirstRun = await checkIfFirstRun();

  if (isFirstRun) {
    console.log('First run detected. Initializing app data...');
    await populateInitialData();
    await initializeCategories();
    await populateInitialExercises();
  } else {
    console.log('App already initialized. Checking for updates...');
    // You can add update logic here if needed
    // await updateExerciseCategories();
  }

  // Set initial language
  setLanguage(getCurrentLanguage());

  // Add event listener for language selection
  const languageSelect = document.getElementById('language-select');
  if (languageSelect) {
    languageSelect.value = getCurrentLanguage();
    languageSelect.addEventListener('change', (event) => {
      setLanguage(event.target.value);
    });
  }

  // Update UI with translations
  updateUITranslations();
}

function updateUITranslations() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = translate(key);
  });
}

async function initializeCategories() {
  const categories = [
    'gym', 'yoga', 'calisthenics', 'cardio', 'pilates', 'hiit', 'gymnastics'
  ];

  for (const category of categories) {
    await database.add('exerciseCategories', { name: translate(category) });
  }
}

async function saveWorkout(workoutData) {
  await database.add('userWorkouts', {...workoutData, synced: false});
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    const registration = await navigator.serviceWorker.ready;
    await registration.sync.register('sync-new-workouts');
  }
}

// Initialize the app
initApp();

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('Service Worker registered successfully:', registration.scope);
      })
      .catch(error => {
        console.log('Service Worker registration failed:', error);
      });
  });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const newWorker = reg.installing;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed') {
          if (navigator.serviceWorker.controller) {
            // New content is available, please refresh
            if (confirm('New content is available. Reload now?')) {
              window.location.reload();
            }
          }
        }
      });
    });
  });

  let refreshing;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
