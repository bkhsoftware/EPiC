import React, { useState, useEffect } from 'react';
import { getAllExercises } from '../data/exercises';
import { dbService } from '../services/IndexedDBService';
import { loadExercisesFromLocalStorage, saveExercisesToLocalStorage } from '../utils/localStorage';

export default function DatabaseDebugPanel() {
  const [stats, setStats] = useState({
    staticExercises: 0,
    dbExercises: 0,
    localStorageExercises: 0,
    isInitialized: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      const staticData = getAllExercises();
      await dbService.initialize();
      const dbData = await dbService.getAll('exercises');
      const lsData = loadExercisesFromLocalStorage();
      const initialized = localStorage.getItem('databaseInitialized') === 'true';

      setStats({
        staticExercises: staticData.length,
        dbExercises: dbData.length,
        localStorageExercises: lsData.length,
        isInitialized: initialized
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      setMessage('Error loading database statistics');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    try {
      setIsLoading(true);
      // Clear IndexedDB
      await dbService.clear('exercises');
      // Clear localStorage
      localStorage.removeItem('databaseInitialized');
      localStorage.removeItem('epic_exercises');
      setMessage('Database reset successfully. Please refresh the page.');
      await loadStats();
    } catch (error) {
      console.error('Error resetting database:', error);
      setMessage('Error resetting database');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      setIsLoading(true);
      const staticData = getAllExercises();
      await dbService.initialize();
      
      // Update IndexedDB
      await dbService.clear('exercises');
      for (const exercise of staticData) {
        await dbService.put('exercises', exercise);
      }
      
      // Update localStorage
      saveExercisesToLocalStorage(staticData);
      
      setMessage('Database synchronized successfully with static data');
      await loadStats();
    } catch (error) {
      console.error('Error syncing database:', error);
      setMessage('Error synchronizing database');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Database Debug Panel</h3>
      
      {isLoading ? (
        <div className="text-center">Loading...</div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div>Static Exercises:</div>
            <div>{stats.staticExercises}</div>
            
            <div>IndexedDB Exercises:</div>
            <div>{stats.dbExercises}</div>
            
            <div>LocalStorage Exercises:</div>
            <div>{stats.localStorageExercises}</div>
            
            <div>Database Initialized:</div>
            <div>{stats.isInitialized ? 'Yes' : 'No'}</div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={handleReset}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Reset Database
            </button>
            <button 
              onClick={handleSync}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Sync with Static Data
            </button>
          </div>
          
          {message && (
            <div className="mt-4 p-2 bg-gray-200 dark:bg-gray-700 rounded">
              {message}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
