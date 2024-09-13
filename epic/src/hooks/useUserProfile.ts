import { useState, useEffect } from 'react';
import { UserProfile } from '../types/User';

const USER_PROFILE_KEY = 'epicUserProfile';

export const useUserProfile = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const storedProfile = localStorage.getItem(USER_PROFILE_KEY);
    if (storedProfile) {
      setUserProfile(JSON.parse(storedProfile));
    }
  }, []);

  const saveUserProfile = (profile: UserProfile) => {
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
    setUserProfile(profile);
  };

  return { userProfile, saveUserProfile };
};
