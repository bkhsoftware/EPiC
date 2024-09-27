// src/types/index.ts

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Gender = 'male' | 'female' | 'other';
export type Goal = 'weight loss' | 'muscle gain' | 'endurance' | 'flexibility';
export type ExerciseType = 'cardio' | 'strength' | 'flexibility' | 'balance';
export type ExerciseCategory = 'calisthenics' | 'gym' | 'yoga' | 'pilates' | 'gymnastics' | 'other';

export interface UserProfile {
  id?: string;
  name: string;
  age: number;
  gender: Gender;
  height: number;
  weight: number;
  fitnessLevel: FitnessLevel;
  goals: Goal[];
  preferredExerciseTypes: ExerciseType[];
  limitations: string[];
  workoutDaysPerWeek: number;
  availableEquipment: string[];
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  muscleGroups: string[];
  equipment: string[];
  difficulty: FitnessLevel;
  type: ExerciseType;
  category: ExerciseCategory;
  instructions: string[];
  durationInMinutes: number;
  caloriesBurnedPerMinute: number;
}

export interface WorkoutDay {
  dayOfWeek: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  id?: string;
  name: string;
  days: WorkoutDay[];
  week: number;
}

export type NewUserProfile = Omit<UserProfile, 'id'>;
export type NewExercise = Omit<Exercise, 'id'>;
