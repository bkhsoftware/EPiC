import { Exercise } from '../../types';

// Import exercise files
import backLever from './back-lever.json';
import running from './running.json';

// Add more imports for other exercise files as needed

// Function to parse dates
const parseExercise = (exercise: any): Exercise => ({
  ...exercise,
  lastModified: exercise.lastModified ? new Date(exercise.lastModified) : new Date()
});

// Combine all exercises into an array
export const exercises: Exercise[] = [
  parseExercise(backLever),
  parseExercise(running),
  // Add more exercises here
];

export const getExerciseById = (id: string): Exercise | undefined => 
  exercises.find(exercise => exercise.id === id);

export const getAllExercises = (): Exercise[] => exercises;

export const getExercisesByType = (type: string): Exercise[] =>
  exercises.filter(exercise => exercise.primaryType === type);

export default exercises;
