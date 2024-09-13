import React, { createContext, useContext, ReactNode } from 'react';
import { UserProfile } from '../types/User';
import { useUserProfile } from '../hooks/useUserProfile';

interface UserContextType {
  userProfile: UserProfile | null;
  saveUserProfile: (profile: UserProfile) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { userProfile, saveUserProfile } = useUserProfile();

  return (
    <UserContext.Provider value={{ userProfile, saveUserProfile }}>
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
