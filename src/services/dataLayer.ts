// src/services/dataLayer.ts

import { UserProfile, NewUserProfile, Exercise, NewExercise } from '../types';

export interface DataLayer {
  // UserProfile operations
  getUserProfile(id: string): Promise<UserProfile | null>;
  createUserProfile(user: NewUserProfile): Promise<UserProfile>;
  updateUserProfile(id: string, user: Partial<UserProfile>): Promise<UserProfile>;
  deleteUserProfile(id: string): Promise<void>;

  // Exercise operations
  getExercise(id: string): Promise<Exercise | null>;
  createExercise(exercise: NewExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<Exercise>): Promise<Exercise>;
  deleteExercise(id: string): Promise<void>;
  searchExercises(criteria: Partial<Exercise>): Promise<Exercise[]>;
}

class LocalDataLayer implements DataLayer {
  // UserProfile operations
  async getUserProfile(id: string): Promise<UserProfile | null> {
    const storedUser = localStorage.getItem(`userProfile_${id}`);
    return storedUser ? JSON.parse(storedUser) : null;
  }

  async createUserProfile(user: NewUserProfile): Promise<UserProfile> {
    const id = Date.now().toString(); // Simple id generation
    const newUser: UserProfile = { ...user, id };
    localStorage.setItem(`userProfile_${id}`, JSON.stringify(newUser));
    return newUser;
  }

  async updateUserProfile(id: string, user: Partial<UserProfile>): Promise<UserProfile> {
    const existingUser = await this.getUserProfile(id);
    if (!existingUser) throw new Error('User not found');
    const updatedUser = { ...existingUser, ...user };
    localStorage.setItem(`userProfile_${id}`, JSON.stringify(updatedUser));
    return updatedUser;
  }

  async deleteUserProfile(id: string): Promise<void> {
    localStorage.removeItem(`userProfile_${id}`);
  }

  // Exercise operations
  async getExercise(id: string): Promise<Exercise | null> {
    const storedExercise = localStorage.getItem(`exercise_${id}`);
    return storedExercise ? JSON.parse(storedExercise) : null;
  }

  async createExercise(exercise: NewExercise): Promise<Exercise> {
    const id = Date.now().toString(); // Simple id generation
    const newExercise: Exercise = { ...exercise, id };
    localStorage.setItem(`exercise_${id}`, JSON.stringify(newExercise));
    return newExercise;
  }

  async updateExercise(id: string, exercise: Partial<Exercise>): Promise<Exercise> {
    const existingExercise = await this.getExercise(id);
    if (!existingExercise) throw new Error('Exercise not found');
    const updatedExercise = { ...existingExercise, ...exercise };
    localStorage.setItem(`exercise_${id}`, JSON.stringify(updatedExercise));
    return updatedExercise;
  }

  async deleteExercise(id: string): Promise<void> {
    localStorage.removeItem(`exercise_${id}`);
  }

  async searchExercises(criteria: Partial<Exercise>): Promise<Exercise[]> {
    const allExercises: Exercise[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('exercise_')) {
        const exercise: Exercise = JSON.parse(localStorage.getItem(key) || '{}');
        allExercises.push(exercise);
      }
    }
    return allExercises.filter(exercise => 
      Object.entries(criteria).every(([key, value]) => exercise[key as keyof Exercise] === value)
    );
  }
}

class CosmicSyncDataLayer implements DataLayer {
  private cosmicSync: any;

  constructor(cosmicSync: any) {
    this.cosmicSync = cosmicSync;
  }

  async getUserProfile(id: string): Promise<UserProfile | null> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async createUserProfile(user: NewUserProfile): Promise<UserProfile> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async updateUserProfile(id: string, user: Partial<UserProfile>): Promise<UserProfile> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async deleteUserProfile(id: string): Promise<void> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async getExercise(id: string): Promise<Exercise | null> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async createExercise(exercise: NewExercise): Promise<Exercise> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async updateExercise(id: string, exercise: Partial<Exercise>): Promise<Exercise> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async deleteExercise(id: string): Promise<void> {
    // Implement method
    throw new Error('Method not implemented.');
  }

  async searchExercises(criteria: Partial<Exercise>): Promise<Exercise[]> {
    // Implement method
    throw new Error('Method not implemented.');
  }
}

export function getDataLayer(cosmicSync?: any): DataLayer {
  if (cosmicSync) {
    return new CosmicSyncDataLayer(cosmicSync);
  }
  return new LocalDataLayer();
}
