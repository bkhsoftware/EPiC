// service-worker.js

const VERSION = '1.0.0';
console.log('Service Worker version:', VERSION);

const CACHE_NAME = 'epic-cache-v2';
const OFFLINE_URL = '/offline.html';

const urlsToCache = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/database.js',
  '/i18n.js',  // Updated to new filename
  '/databaseOperations.js',
  '/dataManagement.js',
  '/exercise-browser.js',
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
  // Check if the request is for a page navigation
  if (event.request.mode === 'navigate' || (event.request.method === 'GET' && event.request.headers.get('accept').includes('text/html'))) {
    event.respondWith(
      fetch(event.request).catch((error) => {
        console.log('Fetch failed; returning offline page instead.', error);
        return caches.match(OFFLINE_URL);
      })
    );
  } else {
    // For non-HTML requests, try the network first, then the cache
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Clone the response before using it
          const responseToCache = response.clone();
          
          // If online, update the cache
          if (response.ok) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          // If offline, try to return from cache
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
  // Implement the logic to send the workout to your server
  // This is a placeholder implementation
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
  // This is a simplified version. In a real app, you'd import your database module
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('EPiCDatabase', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
