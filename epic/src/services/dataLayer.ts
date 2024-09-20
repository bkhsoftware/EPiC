// src/services/dataLayer.ts

import { User } from '../types/User';

export interface DataLayer {
  getUserProfile(): Promise<User>;
  updateUserProfile(user: User): Promise<User>;
  // Add other methods as needed
}

class LocalDataLayer implements DataLayer {
  async getUserProfile(): Promise<User> {
    // Implement local storage logic here
    const storedUser = localStorage.getItem('userProfile');
    return storedUser ? JSON.parse(storedUser) : null;
  }

  async updateUserProfile(user: User): Promise<User> {
    // Implement local storage logic here
    localStorage.setItem('userProfile', JSON.stringify(user));
    return user;
  }
}

export function getDataLayer(): DataLayer {
  // For now, always return LocalDataLayer
  // In the future, this could return different implementations based on configuration
  return new LocalDataLayer();
}
