import React from 'react';
import UserProfileForm from '../components/UserProfile/UserProfileForm';
import { useUserProfile } from '../hooks/useUserProfile';

const UserProfilePage: React.FC = () => {
  const { userProfile, saveUserProfile } = useUserProfile();

  return (
    <div>
      <h2>User Profile</h2>
      {userProfile ? (
        <div>
          <p>Welcome back, {userProfile.name}!</p>
          <UserProfileForm onSubmit={saveUserProfile} initialProfile={userProfile} />
        </div>
      ) : (
        <div>
          <p>Please create your profile to get started:</p>
          <UserProfileForm onSubmit={saveUserProfile} />
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;
