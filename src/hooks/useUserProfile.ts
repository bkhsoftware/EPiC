import { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { getUserProfile, updateUserProfile } from '../services/userService';

export const useUserProfile = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Assuming we have a way to get the user ID, e.g., from localStorage
        const userId = localStorage.getItem('userId');
        if (userId) {
          const userData = await getUserProfile(userId);
          setUser(userData);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const updateUser = async (updatedUser: UserProfile) => {
    try {
      if (!updatedUser.id) {
        throw new Error('User ID is required for updating');
      }
      const updated = await updateUserProfile(updatedUser.id, updatedUser);
      setUser(updated);
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update user profile'));
      throw err;
    }
  };

  return { user, loading, error, updateUser };
};
