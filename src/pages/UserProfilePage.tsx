import React, { useState } from 'react';
import UserProfileForm from '../components/UserProfile/UserProfileForm';
import { useUser } from '../context/UserContext';
import { UserProfile } from '../types';
import styles from './UserProfile.module.css';

const UserProfilePage: React.FC = () => {
  const { userProfile, saveUserProfile, isLoading, error } = useUser();
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSaveProfile = async (profile: UserProfile) => {
    try {
      await saveUserProfile(profile);
      setSaveError(null);
    } catch (err) {
      setSaveError('Failed to save profile. Please try again.');
    }
  };

  if (isLoading) {
    return <div>Loading user profile...</div>;
  }

  if (error) {
    return <div className={styles.error}>Error: {error.message}</div>;
  }

  return (
    <div className={styles.container}>
      <h2>User Profile</h2>
      {userProfile ? (
        <div>
          <p>Welcome back, {userProfile.name}!</p>
          <UserProfileForm onSubmit={handleSaveProfile} initialProfile={userProfile} />
        </div>
      ) : (
        <div>
          <p>Please create your profile to get started:</p>
          <UserProfileForm onSubmit={handleSaveProfile} />
        </div>
      )}
      {saveError && <div className={styles.error}>{saveError}</div>}
    </div>
  );
};

export default UserProfilePage;
