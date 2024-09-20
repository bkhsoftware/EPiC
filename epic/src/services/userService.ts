// src/services/userService.ts

import { User } from '../types/User';
import { getDataLayer } from './dataLayer';

const dataLayer = getDataLayer();

export const getUserProfile = async (): Promise<User> => {
  return dataLayer.getUserProfile();
};

export const updateUserProfile = async (user: User): Promise<User> => {
  return dataLayer.updateUserProfile(user);
};
