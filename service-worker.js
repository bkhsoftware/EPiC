const VERSION = '1.0.1';
console.log('Service Worker version:', VERSION);

const CACHE_NAME = 'epic-cache-v2';
const OFFLINE_URL = '/offline.html';

const urlsToCache = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/css/mobile.css',
  '/css/tablet.css',
  '/css/desktop.css',
  '/js/app.js',
  '/js/database.js',
  '/js/i18n.js',
  '/js/databaseOperations.js',
  '/js/dataManagement.js',
  '/js/exercise-browser.js',
  '/manifest.json',
  '/offline.html',
  // Add other assets (images, fonts, etc.) that should be available offline
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return Promise.all(
          urlsToCache.map(url => {
            return cache.add(url).catch(error => {
              console.warn(`Failed to cache ${url}: ${error}`);
            });
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('New service worker activated');
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate' || (event.request.method === 'GET' && event.request.headers.get('accept').includes('text/html'))) {
    event.respondWith(
      fetch(event.request).catch((error) => {
        console.log('Fetch failed; returning offline page instead.', error);
        return caches.match(OFFLINE_URL);
      })
    );
  } else {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const responseToCache = response.clone();
          if (response.ok) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-new-workouts') {
    event.waitUntil(syncNewWorkouts());
  }
});

async function syncNewWorkouts() {
  try {
    const db = await openDatabase();
    const workouts = await db.getAll('userWorkouts');
    const unsyncedWorkouts = workouts.filter(workout => !workout.synced);
    
    for (const workout of unsyncedWorkouts) {
      await syncWorkoutToServer(workout);
      await markWorkoutAsSynced(workout.id);
    }
  } catch (error) {
    console.error('Error syncing workouts:', error);
  }
}

async function syncWorkoutToServer(workout) {
  const response = await fetch('/api/workouts', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(workout)
  });

  if (!response.ok) {
    throw new Error('Failed to sync workout to server');
  }
}

async function markWorkoutAsSynced(workoutId) {
  const db = await openDatabase();
  const workout = await db.get('userWorkouts', workoutId);
  workout.synced = true;
  await db.put('userWorkouts', workout);
}

async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('EPiCDatabase', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

// Add message event listener for update notifications
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
