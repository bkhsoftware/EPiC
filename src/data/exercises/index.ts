import { Exercise } from '../../types';

// Helper function to convert file names to camelCase
const toCamelCase = (str: string): string => {
  return str.replace(/([-_][a-z])/gi, (group) =>
    group.toUpperCase().replace('-', '').replace('_', '')
  );
};

// Function to parse dates
const parseExercise = (exercise: any): Exercise => ({
  ...exercise,
  lastModified: exercise.lastModified ? new Date(exercise.lastModified) : new Date(),
});

// Type definition for exercise categories
type ExerciseCategory = 'agility-speed' | 'balance-stability' | 'bodyweights-calisthenics' | 'boxing-kickboxing' | 'cardio' | 'climbing' | 'dance' | 'endurance' | 'gymnastics' | 'hiit' | 'kettlebell' | 'kids' | 'martial-arts' | 'weightlifting';

const exerciseFiles: Record<ExerciseCategory, string[]> = {
  'agility-speed': ['high-knees-ladder-drill', 'box-jumps'],
  'balance-stability': ['bosu-ball-squats', 'single-leg-romanian-deadlift'],
  'bodyweights-calisthenics': ['planche', 'one-arm-handstand', 'plank', 'pistol-squat', 'back-lever', 'modified-push-up', 'planche-push-up', 'muscle-up', 'handstand-push-up', 'human-flag', 'planche-hold', 'bodyweight-squat', 'plank-to-pushup', 'russian-twist', 'bicycle-crunches', 'pull-up', 'dead-bug'],
  'boxing-kickboxing': ['jab', 'hook-punch'],
  cardio: ['running', 'sprint-intervals','battle-rope-slam','jump-rope'],
  climbing: ['wrist-rotations'],
  dance: ['basic-zumba-step'],
  endurance: ['butterfly-stroke'],
  gymnastics: ['forward-roll', 'iron-cross'],
  hiit: ['burpees','mountain-climbers','box-jump'],
  kettlebell: ['kettlebell-swing'],
  kids: ['bear-crawls', 'crab-walks', 'jumping-jacks'],
  'martial-arts': ['capoeira-au'],
  weightlifting: ['barbell-back-squat', 'bulgarian-split-squat', 'barbell-deadlift', 'barbell-bench-press','dumbbell-overhead-press','goblet-squat','farmers-carry','overhead-tricep-extension']
};

const loadExercises = (): Exercise[] => {
  return Object.entries(exerciseFiles).flatMap(([folder, files]) =>
    files.map((file) => {
      const variableName = toCamelCase(file);
      let exerciseData;
      try {
        exerciseData = require(`./${folder}/${file}.json`);
      } catch (error) {
        console.error(`Error loading exercise: ${folder}/${file}`, error);
        return null;
      }
      
      if (!exerciseData) {
        console.error(`Exercise data not found: ${folder}/${file}`);
        return null;
      }

      return parseExercise(exerciseData);
    }).filter((exercise): exercise is Exercise => exercise !== null)
  );
};

let exercises: Exercise[] = [];

export const getAllExercises = (): Exercise[] => {
  if (exercises.length === 0) {
    exercises = loadExercises();
  }
  return exercises;
};

export const getExerciseById = (id: string): Exercise | undefined => 
  getAllExercises().find(exercise => exercise.id === id);

export const getExercisesByType = (type: string): Exercise[] =>
  getAllExercises().filter(exercise => exercise.primaryType === type);

export default getAllExercises;
