import { Exercise } from '../types/Exercise';

// This is a mock database. In a real application, this would be replaced with actual database calls.
const mockExercises: Exercise[] = [
  {
    id: '1',
    name: 'Push-ups',
    description: 'A classic bodyweight exercise for upper body strength',
    muscleGroups: ['chest', 'shoulders', 'triceps'],
    equipment: [],
    difficulty: 'beginner',
    type: 'strength',
    instructions: ['Start in a plank position', 'Lower your body until your chest nearly touches the floor', 'Push your body back up to the starting position'],
    durationInMinutes: 5,
    caloriesBurnedPerMinute: 7
  },
  // Add more exercises here...
];

export const getExercises = (): Promise<Exercise[]> => {
  return Promise.resolve(mockExercises);
};

export const getFilteredExercises = (filters: Partial<Exercise>): Promise<Exercise[]> => {
  return Promise.resolve(
    mockExercises.filter(exercise => 
      Object.entries(filters).every(([key, value]) => 
        Array.isArray(exercise[key as keyof Exercise])
          ? (exercise[key as keyof Exercise] as any[]).includes(value)
          : exercise[key as keyof Exercise] === value
      )
    )
  );
};

export const addExercise = (exercise: Omit<Exercise, 'id'>): Promise<Exercise> => {
  const newExercise = { ...exercise, id: Date.now().toString() };
  mockExercises.push(newExercise);
  return Promise.resolve(newExercise);
};

export const updateExercise = (exercise: Exercise): Promise<Exercise> => {
  mockExercises = mockExercises.map(e => e.id === exercise.id ? exercise : e);
  return Promise.resolve(exercise);
};

export const deleteExercise = (id: string): Promise<void> => {
  mockExercises = mockExercises.filter(e => e.id !== id);
  return Promise.resolve();
};
