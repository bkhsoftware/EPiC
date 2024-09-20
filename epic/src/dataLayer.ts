// src/services/dataLayer.ts

import { Exercise } from '../types/Exercise';
import { User } from '../types/User';

export interface DataLayer {
  getExercises(): Promise<Exercise[]>;
  addExercise(exercise: Exercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Exercise): Promise<Exercise>;
  deleteExercise(id: string): Promise<void>;
  getUserProfile(): Promise<User>;
  updateUserProfile(user: User): Promise<User>;
}

class LocalDataLayer implements DataLayer {
  private exercises: Exercise[] = [];
  private user: User | null = null;

  async getExercises(): Promise<Exercise[]> {
    return this.exercises;
  }

  async addExercise(exercise: Exercise): Promise<Exercise> {
    const newExercise = { ...exercise, id: Date.now().toString() };
    this.exercises.push(newExercise);
    return newExercise;
  }

  async updateExercise(id: string, exercise: Exercise): Promise<Exercise> {
    const index = this.exercises.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Exercise not found');
    this.exercises[index] = { ...exercise, id };
    return this.exercises[index];
  }

  async deleteExercise(id: string): Promise<void> {
    const index = this.exercises.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Exercise not found');
    this.exercises.splice(index, 1);
  }

  async getUserProfile(): Promise<User> {
    if (!this.user) throw new Error('User not found');
    return this.user;
  }

  async updateUserProfile(user: User): Promise<User> {
    this.user = user;
    return user;
  }
}

class APIDataLayer implements DataLayer {
  // Implement methods using your current API
  // For now, we'll use placeholder implementations
  async getExercises(): Promise<Exercise[]> {
    // Replace with actual API call
    return [];
  }

  async addExercise(exercise: Exercise): Promise<Exercise> {
    // Replace with actual API call
    return { ...exercise, id: Date.now().toString() };
  }

  async updateExercise(id: string, exercise: Exercise): Promise<Exercise> {
    // Replace with actual API call
    return { ...exercise, id };
  }

  async deleteExercise(id: string): Promise<void> {
    // Replace with actual API call
  }

  async getUserProfile(): Promise<User> {
    // Replace with actual API call
    return { id: '1', name: 'John Doe', email: 'john@example.com' };
  }

  async updateUserProfile(user: User): Promise<User> {
    // Replace with actual API call
    return user;
  }
}

class CosmicSyncDataLayer implements DataLayer {
  // Placeholder for future CosmicSyncCore implementation
  // For now, we'll use the same implementations as APIDataLayer
  // This will be replaced with actual CosmicSyncCore logic in the future
  async getExercises(): Promise<Exercise[]> {
    return [];
  }

  async addExercise(exercise: Exercise): Promise<Exercise> {
    return { ...exercise, id: Date.now().toString() };
  }

  async updateExercise(id: string, exercise: Exercise): Promise<Exercise> {
    return { ...exercise, id };
  }

  async deleteExercise(id: string): Promise<void> {}

  async getUserProfile(): Promise<User> {
    return { id: '1', name: 'John Doe', email: 'john@example.com' };
  }

  async updateUserProfile(user: User): Promise<User> {
    return user;
  }
}

// Factory function to get the appropriate data layer
export function getDataLayer(): DataLayer {
  // Logic to determine which data layer to use
  // For now, return LocalDataLayer
  // In the future, this could return APIDataLayer or CosmicSyncDataLayer
  return new LocalDataLayer();
}
