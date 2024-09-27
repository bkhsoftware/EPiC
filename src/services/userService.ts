// src/services/userService.ts

import { UserProfile, NewUserProfile } from '../types/User';
import { getDataLayer } from './dataLayer';

const dataLayer = getDataLayer();

export const getUserProfile = async (id: string): Promise<UserProfile | null> => {
  return dataLayer.getUserProfile(id);
};

export const createUserProfile = async (user: NewUserProfile): Promise<UserProfile> => {
  return dataLayer.createUserProfile(user);
};

export const updateUserProfile = async (id: string, user: Partial<UserProfile>): Promise<UserProfile> => {
  return dataLayer.updateUserProfile(id, user);
};

export const deleteUserProfile = async (id: string): Promise<void> => {
  return dataLayer.deleteUserProfile(id);
};
