// src/context/UserContext.tsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { dbService } from '../services/IndexedDBService';

interface UserContextType {
  userProfile: UserProfile | null;
  saveUserProfile: (profile: UserProfile) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initializeDB = async () => {
      try {
        await dbService.initialize();
        const savedProfile = await dbService.get<UserProfile>('userProfile', 'current');
        if (savedProfile) {
          setUserProfile(savedProfile);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load user profile'));
      } finally {
        setIsLoading(false);
      }
    };

    initializeDB();
  }, []);

  const saveUserProfile = async (profile: UserProfile) => {
    try {
      await dbService.put('userProfile', profile, 'current');
      setUserProfile(profile);
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to save user profile');
    }
  };

  return (
    <UserContext.Provider value={{ userProfile, saveUserProfile, isLoading, error }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
