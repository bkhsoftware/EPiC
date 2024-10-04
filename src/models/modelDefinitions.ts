// src/models/modelDefinitions.ts
import { UserProfile, Exercise, Difficulty, Gender, Goal, ExerciseType, Discipline, MuscleGroup, Equipment } from '../types';

export const userProfileModel = {
  name: 'UserProfile',
  fields: [
    { name: 'id', type: 'string' },
    { name: 'name', type: 'string', required: true },
    { name: 'age', type: 'number', required: true },
    { name: 'gender', type: 'string', enum: Object.values(Gender), required: true },
    { name: 'height', type: 'number', required: true },
    { name: 'weight', type: 'number', required: true },
    { name: 'difficulty', type: 'string', enum: Object.values(Difficulty), required: true },
    { name: 'goals', type: 'array', items: { type: 'string', enum: Object.values(Goal) } },
    { name: 'preferredExerciseTypes', type: 'array', items: { type: 'string', enum: Object.values(ExerciseType) } },
    { name: 'limitations', type: 'array', items: { type: 'string' } },
    { name: 'workoutDaysPerWeek', type: 'number', required: true },
    { name: 'availableEquipment', type: 'array', items: { type: 'string', enum: Object.values(Equipment) } }
  ]
};

export const exerciseModel = {
  name: 'Exercise',
  fields: [
    { name: 'id', type: 'string', required: true },
    { name: 'name', type: 'string', required: true },
    { name: 'description', type: 'string', required: true },
    { name: 'primaryMuscleGroup', type: 'string', enum: Object.values(MuscleGroup), required: true },
    { name: 'secondaryMuscleGroups', type: 'array', items: { type: 'string', enum: Object.values(MuscleGroup) } },
    { name: 'requiredEquipment', type: 'array', items: { type: 'string', enum: Object.values(Equipment) } },
    { name: 'difficulty', type: 'string', enum: Object.values(Difficulty), required: true },
    { name: 'primaryType', type: 'string', enum: Object.values(ExerciseType), required: true },
    { name: 'secondaryTypes', type: 'array', items: { type: 'string', enum: Object.values(ExerciseType) } },
    { name: 'discipline', type: 'string', enum: Object.values(Discipline), required: true },
    { name: 'instructions', type: 'array', items: { type: 'string' } },
    { name: 'durationInMinutes', type: 'number', required: true },
    { name: 'caloriesBurnedPerMinute', type: 'number', required: true },
    { name: 'wikiLink', type: 'string' },
    { name: 'videoUrl', type: 'string' },
    { name: 'imageUrl', type: 'string' },
    { name: 'benefits', type: 'array', items: { type: 'string' } },
    { name: 'variations', type: 'array', items: { type: 'string' } },
    { name: 'tags', type: 'array', items: { type: 'string' } },
    { name: 'createdBy', type: 'string' },
    { name: 'lastModified', type: 'date' }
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
