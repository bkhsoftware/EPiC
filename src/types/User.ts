// src/types/User.ts

import { UserProfileType } from '../models/modelDefinitions';

export type UserProfile = UserProfileType;

// If you need to extend the UserProfile type with additional properties or methods,
// you can do so like this:
// export interface UserProfile extends UserProfileType {
//   additionalMethod(): void;
// }

// If you need to create a type for creating a new user (without an id),
// you can do so like this:
export type NewUserProfile = Omit<UserProfile, 'id'>;
