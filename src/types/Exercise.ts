// src/types/Exercise.ts

import { ExerciseType } from '../models/modelDefinitions';

export type Exercise = ExerciseType;

// If you need to extend the Exercise type with additional properties or methods,
// you can do so like this:
// export interface Exercise extends ExerciseType {
//   additionalMethod(): void;
// }

// If you need to create a type for creating a new exercise (without an id),
// you can do so like this:
export type NewExercise = Omit<Exercise, 'id'>;
