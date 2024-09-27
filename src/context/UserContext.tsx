// src/context/UserContext.tsx

import React, { createContext, useContext, ReactNode } from 'react';
import { UserProfile } from '../types';
import { useUserProfile } from '../hooks/useUserProfile';

interface UserContextType {
  userProfile: UserProfile | null;
  saveUserProfile: (profile: UserProfile) => Promise<UserProfile>;
  isLoading: boolean;
  error: Error | null;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user: userProfile, loading: isLoading, error, updateUser: saveUserProfile } = useUserProfile();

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
