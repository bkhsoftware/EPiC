import React, { useState } from 'react';
import UserProfileForm from '../components/UserProfile/UserProfileForm';
import Toast from '../components/common/Toast/Toast';
import { useUser } from '../context/UserContext';
import { UserProfile } from '../types';
import styles from './UserProfile.module.css';

interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

const UserProfilePage: React.FC = () => {
  const { userProfile, saveUserProfile, isLoading, error } = useUser();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: '',
    type: 'success'
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({
      show: true,
      message,
      type
    });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const handleSaveProfile = async (profile: UserProfile) => {
    console.log('Attempting to save profile:', profile); // Debug log
    setIsSaving(true);
    try {
      await saveUserProfile(profile);
      showToast('Profile saved successfully! 🎉');
      console.log('Profile saved successfully in UserProfilePage'); // Debug log
      setSaveError(null);
    } catch (err) {
      showToast('Failed to save profile. Please try again.', 'error');
      console.error('Error saving profile:', err); // Debug log
      setSaveError('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error: {error.message}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4">
      <h2 className="text-2xl font-bold mb-6">User Profile</h2>
      {userProfile ? (
        <div>
          <p className="mb-4">Welcome back, {userProfile.name}!</p>
          <UserProfileForm 
            onSubmit={handleSaveProfile} 
            initialProfile={userProfile}
            isSaving={isSaving}
          />
        </div>
      ) : (
        <div>
          <p className="mb-4">Please create your profile to get started:</p>
          <UserProfileForm 
            onSubmit={handleSaveProfile}
            isSaving={isSaving}
          />
        </div>
      )}
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </div>
  );
};

export default UserProfilePage;
