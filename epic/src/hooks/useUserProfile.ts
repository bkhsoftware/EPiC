// src/hooks/useUserProfile.ts

import { useState, useEffect } from 'react';
import { User } from '../types/User';
import { getUserProfile, updateUserProfile } from '../services/userService';

export const useUserProfile = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getUserProfile();
        setUser(userData);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const updateUser = async (updatedUser: User) => {
    try {
      const updated = await updateUserProfile(updatedUser);
      setUser(updated);
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      throw err;
    }
  };

  return { user, loading, error, updateUser };
};
