// src/models/modelDefinitions.ts
import { UserProfile, Exercise, FitnessLevel, Gender, Goal, ExerciseType, ExerciseCategory } from '../types';

export const userProfileModel = {
  name: 'UserProfile',
  fields: [
    { name: 'id', type: 'string' },
    { name: 'name', type: 'string', required: true },
    { name: 'age', type: 'number', required: true },
    { name: 'gender', type: 'string', enum: ['male', 'female', 'other'] as Gender[], required: true },
    { name: 'height', type: 'number', required: true },
    { name: 'weight', type: 'number', required: true },
    { name: 'fitnessLevel', type: 'string', enum: ['beginner', 'intermediate', 'advanced'] as FitnessLevel[], required: true },
    { name: 'goals', type: 'array', items: { type: 'string', enum: ['weight loss', 'muscle gain', 'endurance', 'flexibility'] as Goal[] } },
    { name: 'preferredExerciseTypes', type: 'array', items: { type: 'string', enum: ['cardio', 'strength', 'flexibility', 'balance'] as ExerciseType[] } },
    { name: 'limitations', type: 'array', items: { type: 'string' } },
    { name: 'workoutDaysPerWeek', type: 'number', required: true },
    { name: 'availableEquipment', type: 'array', items: { type: 'string' } }
  ]
};

export const exerciseModel = {
  name: 'Exercise',
  fields: [
    { name: 'id', type: 'string', required: true },
    { name: 'name', type: 'string', required: true },
    { name: 'description', type: 'string', required: true },
    { name: 'muscleGroups', type: 'array', items: { type: 'string' } },
    { name: 'equipment', type: 'array', items: { type: 'string' } },
    { name: 'difficulty', type: 'string', enum: ['beginner', 'intermediate', 'advanced'] as FitnessLevel[], required: true },
    { name: 'type', type: 'string', enum: ['strength', 'cardio', 'flexibility', 'balance'] as ExerciseType[], required: true },
    { name: 'category', type: 'string', enum: ['calisthenics', 'gym', 'yoga', 'pilates', 'gymnastics', 'other'] as ExerciseCategory[], required: true },
    { name: 'instructions', type: 'array', items: { type: 'string' } },
    { name: 'durationInMinutes', type: 'number', required: true },
    { name: 'caloriesBurnedPerMinute', type: 'number', required: true }
  ]
};

// Helper type to extract field names from a model definition
export type ModelFields<T> = T extends { fields: Array<{ name: infer K extends string }> } ? K : never;

// Helper type to create a type from a model definition
export type ModelType<T> = {
  [K in ModelFields<T>]: any;
};

// Convenience types for our models
export type UserProfileType = ModelType<typeof userProfileModel>;
export type ModelExerciseType = ModelType<typeof exerciseModel>;
