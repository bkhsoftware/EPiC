// src/components/ExerciseProgrammer/workoutPlanGenerator.ts

import { 
  Exercise, 
  UserProfile, 
  WorkoutPlan, 
  MuscleGroup, 
  ExerciseType,
  ExerciseParameters,
  Goal, 
  Difficulty,
  WorkoutGenerationParams,
  DayWorkoutParams,
  GeneratorResult
} from '../../types';

import {
  calculateIntensity,
  getOptimizedWorkoutDays,
  filterExercisesByEquipment,
  getTargetMuscleGroups,
  formatExerciseInstructions,
  getExerciseDuration,
  ExerciseTimings,
  exerciseTimings,
  calculateExerciseDuration
} from '../../utils/workoutUtils';

import {
  isStrengthExercise,
  isCardioExercise,
  matchesTargets,
  getDayTargetMuscles
} from '../../utils/workoutGeneratorUtils';

const DEBUG = true;
const log = (...args: any[]) => {
  if (DEBUG) console.log(...args);
};



// Define type order as a const to ensure type safety
const typeOrder = {
  [ExerciseType.Strength]: 1,
  [ExerciseType.Power]: 2,
  [ExerciseType.HIIT]: 3,
  [ExerciseType.Cardio]: 4,
  [ExerciseType.Endurance]: 5,
  [ExerciseType.Flexibility]: 6,
  [ExerciseType.Balance]: 7,
  [ExerciseType.Agility]: 8,
  [ExerciseType.CoreStability]: 9,
  [ExerciseType.Rehabilitation]: 10,
  [ExerciseType.MetabolicConditioning]: 11
} as const;

export async function generateWorkoutPlan(params: WorkoutGenerationParams): Promise<GeneratorResult> {
  console.log('Starting workout plan generation with params:', params);
  
  const workoutDays = getOptimizedWorkoutDays(params.userProfile);
  const baseIntensity = params.intensityPreference;

  const plan: WorkoutPlan = {
    name: `${params.userProfile.name}'s Workout Plan`,
    days: [],
    week: 1,
    intensity: baseIntensity,
    targetMuscleGroups: params.selectedMuscleGroups
  };

  // Debug information
  const debug = {
    params,
    workoutDays,
    baseIntensity,
    generatedDays: [] as any[]
  };

  // Generate workouts for each day
  for (let i = 0; i < workoutDays.length; i++) {
    const dayOfWeek = workoutDays[i];
    const dayTargets = getDayTargetMuscles(
      params.selectedMuscleGroups,
      i,
      params.varietyPreference
    );

    const dayExercises = await generateDayWorkout({
      userProfile: params.userProfile,
      availableExercises: params.availableExercises,
      dayTargets,
      baseIntensity,
      dayIndex: i,
      strengthExerciseCount: Math.round(params.exercisesPerSession * params.strengthFocus),
      cardioExerciseCount: Math.round(params.exercisesPerSession * (1 - params.strengthFocus)),
      strengthTime: params.sessionDuration * params.strengthFocus,
      cardioTime: params.sessionDuration * (1 - params.strengthFocus),
      setsPreference: params.setsPreference,
      repsPreference: params.repsPreference,
      varietyPreference: params.varietyPreference
    });

    debug.generatedDays.push({
      dayOfWeek,
      targets: dayTargets,
      exercises: dayExercises.map(e => e.name)
    });

    if (dayExercises.length > 0) {
      plan.days.push({
        dayOfWeek,
        exercises: dayExercises,
        targetMuscleGroups: dayTargets,
        totalVolume: calculateDayVolume(dayExercises, params.userProfile)
      });
    }
  }

  return { plan, debug };
}
const difficultyLevels = {
  [Difficulty.Beginner]: 1,
  [Difficulty.Intermediate]: 2,
  [Difficulty.Advanced]: 3,
  [Difficulty.Expert]: 4,
  [Difficulty.Elite]: 5,
  [Difficulty.Master]: 6
} as const;

async function generateDayWorkout(params: DayWorkoutParams): Promise<Exercise[]> {
  const dayExercises: Exercise[] = [];
  let remainingStrengthTime = params.strengthTime;
  let remainingCardioTime = params.cardioTime;

  const strengthExercises = params.availableExercises.filter((e: Exercise) => 
    isStrengthExercise(e) && matchesTargets(e, params.dayTargets)
  );

  for (let i = 0; i < params.strengthExerciseCount; i++) {
    const exercise = selectExercise(strengthExercises, dayExercises, params);
    if (exercise) {
      const duration = getExerciseDuration(exercise, {
        sets: params.setsPreference.min,
        repsPerSet: params.repsPreference.min,
        intensity: params.baseIntensity
      });
      
      if (duration > 0 && duration <= remainingStrengthTime) {
        dayExercises.push(exercise);
        remainingStrengthTime = Math.max(0, remainingStrengthTime - duration);
      }
    }
  }

  const cardioExercises = params.availableExercises.filter((e: Exercise) => 
    isCardioExercise(e) && matchesTargets(e, params.dayTargets)
  );

  for (let i = 0; i < params.cardioExerciseCount; i++) {
    const exercise = selectExercise(cardioExercises, dayExercises, params);
    if (exercise) {
      const duration = getExerciseDuration(exercise, {
        duration: Math.min(30, remainingCardioTime),
        intensity: params.baseIntensity
      });
      
      if (duration > 0 && duration <= remainingCardioTime) {
        dayExercises.push(exercise);
        remainingCardioTime = Math.max(0, remainingCardioTime - duration);
      }
    }
  }

  return dayExercises;
}

function selectExercise(
  available: Exercise[], 
  selected: Exercise[], 
  params: DayWorkoutParams
): Exercise | null {
  // Sort available exercises by suitability
  const sortedExercises = available
    .filter(e => !selected.includes(e))
    .sort((a, b) => {
      const scoreA = calculateExerciseScore(a, selected, params);
      const scoreB = calculateExerciseScore(b, selected, params);
      return scoreB - scoreA;
    });

  return sortedExercises[0] || null;
}

function calculateExerciseScore(
  exercise: Exercise,
  selectedExercises: Exercise[],
  params: DayWorkoutParams
): number {
  const { varietyPreference, userProfile } = params;
  
  let score = 1;

  // Prefer exercises that match the user's level
  const levelMatch = Math.abs(
    difficultyLevels[exercise.difficulty] - 
    difficultyLevels[userProfile.difficulty]
  );
  score *= (1 - levelMatch * 0.2);

  // Prefer varied muscle groups if variety is high
  const muscleGroupOverlap = selectedExercises.filter(e =>
    e.primaryMuscleGroup === exercise.primaryMuscleGroup
  ).length;
  score *= (1 - muscleGroupOverlap * varietyPreference);

  // Prefer exercises that use available equipment
  const hasRequiredEquipment = exercise.requiredEquipment.every(eq =>
    userProfile.availableEquipment.includes(eq) || eq.toLowerCase() === 'none'
  );
  score *= hasRequiredEquipment ? 1 : 0;

  return score;
}

function calculateTotalWorkoutDuration(profile: UserProfile): number {
  const baseDurations = {
    [Difficulty.Beginner]: 45,
    [Difficulty.Intermediate]: 60,
    [Difficulty.Advanced]: 75,
    [Difficulty.Expert]: 90,
    [Difficulty.Elite]: 100,
    [Difficulty.Master]: 120
  } as const;

  const baseDuration = baseDurations[profile.difficulty] || 60;

  const goalModifier = 
    profile.goals.includes(Goal.Endurance) ? 1.2 :
    profile.goals.includes(Goal.MuscleGain) ? 1.1 : 1;

  return Math.round(baseDuration * goalModifier);
}

function calculateDayVolume(exercises: Exercise[], profile: UserProfile): number {
  return exercises.reduce((total, exercise) => {
    const { duration } = calculateExerciseDuration(exercise, profile);
    return total + (duration * exercise.caloriesBurnedPerMinute);
  }, 0);
}


