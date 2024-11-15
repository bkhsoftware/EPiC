// src/utils/workoutUtils.ts

import { Exercise, MuscleGroup, UserProfile, Difficulty, ExerciseType, Equipment, Goal } from '../types';

export const getOptimizedWorkoutDays = (profile: UserProfile): string[] => {
  const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const daysCount = profile.workoutDaysPerWeek;
  
  // For 3 days, aim for M/W/F pattern
  if (daysCount === 3) {
    return ['Monday', 'Wednesday', 'Friday'];
  }
  
  // For other frequencies, distribute evenly
  const spacing = Math.floor(7 / daysCount);
  return Array.from({ length: daysCount }, (_, i) => 
    allDays[(i * spacing) % 7]
  );
};

export const optimizeWorkout = (exercises: Exercise[], profile: UserProfile): Exercise[] => {
  return exercises.sort((a, b) => {
    // Compound movements first
    if (a.secondaryMuscleGroups.length !== b.secondaryMuscleGroups.length) {
      return b.secondaryMuscleGroups.length - a.secondaryMuscleGroups.length;
    }
    // Then by intensity
    return b.caloriesBurnedPerMinute - a.caloriesBurnedPerMinute;
  });
};

export const calculateIntensity = (profile: UserProfile): number => {
  const baseIntensity = {
    [Difficulty.Beginner]: 0.6,
    [Difficulty.Intermediate]: 0.75,
    [Difficulty.Advanced]: 0.9,
    [Difficulty.Expert]: 0.95,
    [Difficulty.Elite]: 0.98,
    [Difficulty.Master]: 1.0
  }[profile.difficulty];

  // Adjust based on goals
  const goalIntensityModifier = profile.goals.includes(Goal.MuscleGain) ? 0.1 : 0;
  
  return Math.min((baseIntensity || 0.7) + goalIntensityModifier, 1);
};

export const calculateExerciseIntensity = (
  exercise: Exercise,
  baseIntensity: number,
  week: number,
  dayIndex: number
): Exercise => {
  const progressionRate = 0.05; // 5% increase per week
  const weeklyProgression = 1 + (progressionRate * (week - 1));
  
  // Daily undulation - vary intensity throughout the week
  const dailyUndulation = 1 + ([-0.1, 0, 0.1, -0.05, 0.05][dayIndex] || 0);

  const finalIntensity = baseIntensity * weeklyProgression * dailyUndulation;

  return {
    ...exercise,
    durationInMinutes: Math.round(exercise.durationInMinutes * finalIntensity),
    caloriesBurnedPerMinute: Math.round(exercise.caloriesBurnedPerMinute * finalIntensity)
  };
};

export const calculateRecoveryTime = (
  muscleGroup: MuscleGroup,
  difficulty: Difficulty,
  intensity: number
): number => {
  const baseRecoveryHours = {
    [Difficulty.Beginner]: 48,
    [Difficulty.Intermediate]: 36,
    [Difficulty.Advanced]: 24,
    [Difficulty.Expert]: 20,
    [Difficulty.Elite]: 18,
    [Difficulty.Master]: 16
  }[difficulty] || 36;

  // Update muscleGroupModifier to include all muscle groups
  const muscleGroupModifier = {
    [MuscleGroup.FullBody]: 1.3,
    [MuscleGroup.Back]: 1.2,
    [MuscleGroup.Chest]: 1.1,
    [MuscleGroup.Quads]: 1.2,
    [MuscleGroup.Hamstrings]: 1.2,
    [MuscleGroup.Shoulders]: 1.0,
    [MuscleGroup.Biceps]: 0.9,
    [MuscleGroup.Triceps]: 0.9,
    [MuscleGroup.Forearms]: 0.8,
    [MuscleGroup.Neck]: 0.7,
    [MuscleGroup.Abs]: 1.0,
    [MuscleGroup.Obliques]: 1.0,
    [MuscleGroup.TransverseAbdominis]: 1.0,
    [MuscleGroup.LowerBack]: 1.2,
    [MuscleGroup.Glutes]: 1.1,
    [MuscleGroup.Calves]: 0.8,
    [MuscleGroup.HipFlexors]: 1.0,
    [MuscleGroup.Adductors]: 0.9,
    [MuscleGroup.Abductors]: 0.9,
    [MuscleGroup.Diaphragm]: 0.7
  }[muscleGroup] || 1.0;

  return Math.round(baseRecoveryHours * muscleGroupModifier * intensity);
};

export const getMuscleGroupBalance = (exercises: Exercise[]): Record<MuscleGroup, number> => {
  const balance: Record<MuscleGroup, number> = Object.values(MuscleGroup).reduce(
    (acc, group) => ({ ...acc, [group]: 0 }),
    {} as Record<MuscleGroup, number>
  );

  exercises.forEach(exercise => {
    balance[exercise.primaryMuscleGroup]++;
    exercise.secondaryMuscleGroups.forEach(group => {
      balance[group] += 0.5; // Count secondary involvement as half
    });
  });

  return balance;
};

export const filterExercisesByEquipment = (exercises: Exercise[], availableEquipment: string[]): Exercise[] => {
  // Convert string equipment to Equipment enum values
  const equipmentEnumValues = availableEquipment.map(eq => {
    // Try to find matching enum value (case-insensitive)
    const enumValue = Object.values(Equipment).find(
      enumEq => enumEq.toLowerCase() === eq.toLowerCase()
    );
    return enumValue || Equipment.None;
  });

  if (!equipmentEnumValues.length || equipmentEnumValues.includes(Equipment.None)) {
    return exercises; // Return all exercises if no equipment specified or 'none' is included
  }
  
  return exercises.filter(exercise => {
    // Convert exercise equipment to enum values as well
    const exerciseEquipment = exercise.requiredEquipment.map(eq => {
      const enumValue = Object.values(Equipment).find(
        enumEq => enumEq.toLowerCase() === eq.toLowerCase()
      );
      return enumValue || Equipment.None;
    });

    return exerciseEquipment.every(eq => equipmentEnumValues.includes(eq));
  });
};

export const isBalancedWorkout = (
  currentExercises: Exercise[],
  candidateExercise: Exercise
): boolean => {
  const balance = getMuscleGroupBalance(currentExercises);
  const maxUsage = Math.max(...Object.values(balance));
  
  // Check if adding this exercise would create imbalance
  const primaryUsage = balance[candidateExercise.primaryMuscleGroup];
  return primaryUsage < maxUsage || primaryUsage === 0;
};

export const getTargetMuscleGroups = (profile: UserProfile): MuscleGroup[] => {
  const primaryGoal = profile.goals[0];
  
  switch (primaryGoal) {
    case Goal.MuscleGain:
      return [
        MuscleGroup.Chest, 
        MuscleGroup.Back, 
        MuscleGroup.Shoulders,
        MuscleGroup.Quads,
        MuscleGroup.Hamstrings
      ];
    case Goal.WeightLoss:
      return [
        MuscleGroup.FullBody,
        MuscleGroup.Quads,
        MuscleGroup.Back
      ];
    default:
      return [MuscleGroup.FullBody];
  }
};

export const calculateWorkoutDuration = (profile: UserProfile): number => {
  const baseDuration = {
    [Difficulty.Beginner]: 45,
    [Difficulty.Intermediate]: 60,
    [Difficulty.Advanced]: 75,
    [Difficulty.Expert]: 90,
    [Difficulty.Elite]: 100,
    [Difficulty.Master]: 120
  }[profile.difficulty] || 60;

  // Adjust based on goals
  const goalDurationModifier = {
    [Goal.WeightLoss]: 15,
    [Goal.MuscleGain]: 0,
    [Goal.Endurance]: 30,
    [Goal.Flexibility]: -15
  }[profile.goals[0]] || 0;

  return baseDuration + goalDurationModifier;
};

export interface BaseWorkoutPlan {
  id?: string;
  name: string;
  days: EnhancedWorkoutDay[];
  week: number;
  intensity: number;
  targetMuscleGroups: MuscleGroup[];
}

export interface EnhancedWorkoutDay {
  dayOfWeek: string;
  exercises: Exercise[];
  targetMuscleGroups: MuscleGroup[];
  totalVolume: number;
}

export interface ExerciseParameters {
  sets?: number;
  repsPerSet?: number;
  restBetweenSets?: number;
  duration?: number;
  intensity: number;
}

// Define base parameters for different exercise types
const exerciseTypeParameters: Partial<Record<ExerciseType, (difficulty: Difficulty) => ExerciseParameters>> = {
  [ExerciseType.Strength]: (difficulty: Difficulty) => ({
    sets: {
      [Difficulty.Beginner]: 3,
      [Difficulty.Intermediate]: 4,
      [Difficulty.Advanced]: 5,
      [Difficulty.Expert]: 5,
      [Difficulty.Elite]: 6,
      [Difficulty.Master]: 6,
    }[difficulty] || 3,
    repsPerSet: {
      [Difficulty.Beginner]: 12,
      [Difficulty.Intermediate]: 10,
      [Difficulty.Advanced]: 8,
      [Difficulty.Expert]: 6,
      [Difficulty.Elite]: 5,
      [Difficulty.Master]: 4,
    }[difficulty] || 10,
    restBetweenSets: {
      [Difficulty.Beginner]: 90,
      [Difficulty.Intermediate]: 75,
      [Difficulty.Advanced]: 60,
      [Difficulty.Expert]: 45,
      [Difficulty.Elite]: 30,
      [Difficulty.Master]: 30,
    }[difficulty] || 60,
    intensity: {
      [Difficulty.Beginner]: 0.6,
      [Difficulty.Intermediate]: 0.7,
      [Difficulty.Advanced]: 0.8,
      [Difficulty.Expert]: 0.85,
      [Difficulty.Elite]: 0.9,
      [Difficulty.Master]: 0.95,
    }[difficulty] || 0.7
  }),
  [ExerciseType.Cardio]: (difficulty: Difficulty) => ({
    duration: {
      [Difficulty.Beginner]: 20,
      [Difficulty.Intermediate]: 30,
      [Difficulty.Advanced]: 45,
      [Difficulty.Expert]: 60,
      [Difficulty.Elite]: 75,
      [Difficulty.Master]: 90,
    }[difficulty] || 30,
    intensity: {
      [Difficulty.Beginner]: 0.5,
      [Difficulty.Intermediate]: 0.6,
      [Difficulty.Advanced]: 0.7,
      [Difficulty.Expert]: 0.8,
      [Difficulty.Elite]: 0.85,
      [Difficulty.Master]: 0.9,
    }[difficulty] || 0.6
  }),
  [ExerciseType.HIIT]: (difficulty: Difficulty) => ({
    duration: {
      [Difficulty.Beginner]: 10,
      [Difficulty.Intermediate]: 15,
      [Difficulty.Advanced]: 20,
      [Difficulty.Expert]: 25,
      [Difficulty.Elite]: 30,
      [Difficulty.Master]: 35,
    }[difficulty] || 15,
    intensity: {
      [Difficulty.Beginner]: 0.7,
      [Difficulty.Intermediate]: 0.8,
      [Difficulty.Advanced]: 0.85,
      [Difficulty.Expert]: 0.9,
      [Difficulty.Elite]: 0.95,
      [Difficulty.Master]: 1.0,
    }[difficulty] || 0.8
  }),
  // Add parameters for other exercise types...
  [ExerciseType.Flexibility]: () => ({
    duration: 10,
    intensity: 0.4
  }),
  [ExerciseType.Balance]: () => ({
    duration: 15,
    intensity: 0.5
  }),
  [ExerciseType.Power]: (difficulty: Difficulty) => ({
    sets: {
      [Difficulty.Beginner]: 3,
      [Difficulty.Intermediate]: 4,
      [Difficulty.Advanced]: 5,
      [Difficulty.Expert]: 6,
      [Difficulty.Elite]: 6,
      [Difficulty.Master]: 7,
    }[difficulty] || 4,
    repsPerSet: {
      [Difficulty.Beginner]: 8,
      [Difficulty.Intermediate]: 6,
      [Difficulty.Advanced]: 5,
      [Difficulty.Expert]: 4,
      [Difficulty.Elite]: 3,
      [Difficulty.Master]: 2,
    }[difficulty] || 6,
    restBetweenSets: 120, // Power exercises need more rest
    intensity: 0.9
  }),
  [ExerciseType.Endurance]: (difficulty: Difficulty) => ({
    duration: {
      [Difficulty.Beginner]: 30,
      [Difficulty.Intermediate]: 45,
      [Difficulty.Advanced]: 60,
      [Difficulty.Expert]: 90,
      [Difficulty.Elite]: 120,
      [Difficulty.Master]: 150,
    }[difficulty] || 45,
    intensity: 0.6
  }),
  [ExerciseType.Agility]: () => ({
    duration: 20,
    intensity: 0.7
  }),
  [ExerciseType.Rehabilitation]: () => ({
    duration: 30,
    intensity: 0.5
  }),
  [ExerciseType.CoreStability]: () => ({
    duration: 15,
    intensity: 0.6
  }),
  [ExerciseType.MetabolicConditioning]: () => ({
    duration: 25,
    intensity: 0.8
  })
};

// Enhanced calculateWorkoutDuration function
export const calculateExerciseDuration = (
  exercise: Exercise,
  profile: UserProfile
): { duration: number; parameters: ExerciseParameters } => {
  const getDefaultParams = (): ExerciseParameters => ({
    duration: 30,
    intensity: 0.7
  });

  const baseParams = exerciseTypeParameters[exercise.primaryType]?.(profile.difficulty) || 
    getDefaultParams();

  const goalAdjustment = profile.goals.includes(Goal.MuscleGain) ? 1.2 : 
    profile.goals.includes(Goal.Endurance) ? 1.3 : 1;

  if (baseParams.sets && baseParams.repsPerSet && baseParams.restBetweenSets) {
    const timePerRep = 4; // seconds
    const totalExerciseTime = 
      (baseParams.sets * baseParams.repsPerSet * timePerRep + 
       (baseParams.sets - 1) * baseParams.restBetweenSets) / 60;
    
    return {
      duration: Math.round(totalExerciseTime * goalAdjustment),
      parameters: {
        ...baseParams,
        duration: Math.round(totalExerciseTime * goalAdjustment)
      }
    };
  }

  return {
    duration: Math.round((baseParams.duration || 30) * goalAdjustment),
    parameters: {
      ...baseParams,
      duration: Math.round((baseParams.duration || 30) * goalAdjustment)
    }
  };
};

// Helper function to format exercise instructions based on type
export const formatExerciseInstructions = (
  exercise: Exercise,
  parameters: ExerciseParameters
): string[] => {
  const baseInstructions = exercise.instructions;
  
  if (parameters.sets && parameters.repsPerSet) {
    return [
      `Perform ${parameters.sets} sets of ${parameters.repsPerSet} repetitions.`,
      `Rest ${parameters.restBetweenSets} seconds between sets.`,
      'Focus on proper form and controlled movement.',
      ...baseInstructions
    ];
  } else if (parameters.duration) {
    return [
      `Perform for ${parameters.duration} minutes at ${Math.round(parameters.intensity * 100)}% intensity.`,
      ...baseInstructions
    ];
  }
  
  return baseInstructions;
};

interface ExerciseDifficultyRating {
  technicalDifficulty: number;  // 1-10
  strengthRequirement: number;  // 1-10
  enduranceRequirement: number; // 1-10
}

const exerciseDifficultyRatings: Record<string, ExerciseDifficultyRating> = {
  'Human Flag': {
    technicalDifficulty: 9,
    strengthRequirement: 9,
    enduranceRequirement: 7
  },
  'Back Lever': {
    technicalDifficulty: 8,
    strengthRequirement: 8,
    enduranceRequirement: 7
  },
  'Battle Rope Slam': {
    technicalDifficulty: 3,
    strengthRequirement: 4,
    enduranceRequirement: 7
  },
  // Add more exercises...
};

export interface ExerciseTimings {
  duration?: number;
  minDuration?: number;
  maxDuration?: number;
  intensity: number;
  sets?: number;
  repsPerSet?: number;
  restBetweenSets?: number;
  typicalSets?: number;
  typicalReps?: number;
  maxSetsPerSession?: number;
}

const DEFAULT_PARAMS: ExerciseTimings = {
  duration: 30,
  minDuration: 20,
  maxDuration: 40,
  intensity: 0.7,
  restBetweenSets: 60
};

export const exerciseTimings: Record<ExerciseType, ExerciseTimings> = {
  [ExerciseType.Strength]: {
    typicalSets: 3,
    maxSetsPerSession: 5,
    typicalReps: 12,
    restBetweenSets: 90,
    intensity: 0.8,
    duration: 5,
    minDuration: 3,
    maxDuration: 8
  },
  [ExerciseType.Power]: {
    typicalSets: 5,
    maxSetsPerSession: 8,
    typicalReps: 5,
    restBetweenSets: 120,
    intensity: 0.9,
    duration: 3,
    minDuration: 2,
    maxDuration: 5
  },
  [ExerciseType.Cardio]: {
    duration: 20,
    minDuration: 15,
    maxDuration: 45,
    intensity: 0.7
  },
  [ExerciseType.HIIT]: {
    duration: 15,
    minDuration: 10,
    maxDuration: 30,
    intensity: 0.9
  },
  [ExerciseType.CoreStability]: {
    duration: 10,
    minDuration: 5,
    maxDuration: 15,
    intensity: 0.7,
    typicalSets: 3,
    typicalReps: 15,
    restBetweenSets: 60,
    maxSetsPerSession: 4
  },
  [ExerciseType.Flexibility]: {
    duration: 10,
    minDuration: 5,
    maxDuration: 15,
    intensity: 0.5
  },
  [ExerciseType.Balance]: {
    duration: 8,
    minDuration: 5,
    maxDuration: 12,
    intensity: 0.6
  },
  [ExerciseType.Endurance]: {
    duration: 30,
    minDuration: 20,
    maxDuration: 60,
    intensity: 0.6
  },
  [ExerciseType.Agility]: {
    duration: 15,
    minDuration: 10,
    maxDuration: 20,
    intensity: 0.8
  },
  [ExerciseType.Rehabilitation]: {
    duration: 12,
    minDuration: 8,
    maxDuration: 15,
    intensity: 0.4,
    typicalSets: 2,
    typicalReps: 15,
    restBetweenSets: 60,
    maxSetsPerSession: 3
  },
  [ExerciseType.MetabolicConditioning]: {
    duration: 15,
    minDuration: 10,
    maxDuration: 25,
    intensity: 0.8,
    typicalSets: 3,
    typicalReps: 20,
    restBetweenSets: 45,
    maxSetsPerSession: 5
  }
};

export function getExerciseTimings(exercise: Exercise): ExerciseTimings {
  // First try to get timings by primaryType
  const timings = exerciseTimings[exercise.primaryType];
  if (timings) return timings;

  // If not found, try to determine type from exercise properties
  if (exercise.name.toLowerCase().includes('plank') || 
      exercise.primaryMuscleGroup === MuscleGroup.Abs || 
      exercise.primaryMuscleGroup === MuscleGroup.TransverseAbdominis) {
    return exerciseTimings[ExerciseType.CoreStability];
  }

  console.warn(`No specific timing found for exercise type: ${exercise.primaryType}. Using default parameters.`);
  return DEFAULT_PARAMS;
}

interface DifficultyThreshold {
  tech: number;
  strength: number;
  endurance: number;
}

const difficultyThresholds: Record<Difficulty, DifficultyThreshold> = {
  [Difficulty.Beginner]: { tech: 4, strength: 4, endurance: 4 },
  [Difficulty.Intermediate]: { tech: 6, strength: 6, endurance: 6 },
  [Difficulty.Advanced]: { tech: 8, strength: 8, endurance: 8 },
  [Difficulty.Expert]: { tech: 9, strength: 9, endurance: 9 },
  [Difficulty.Elite]: { tech: 10, strength: 10, endurance: 10 },
  [Difficulty.Master]: { tech: 10, strength: 10, endurance: 10 }
} as const;

function isExerciseAppropriate(
  exercise: Exercise,
  userProfile: UserProfile,
  dayIndex: number
): boolean {
  // First check equipment
  const hasRequiredEquipment = exercise.requiredEquipment.every(eq => 
    userProfile.availableEquipment.includes(eq) || eq.toLowerCase() === 'none'
  );
  
  if (!hasRequiredEquipment) {
    console.log(`Exercise ${exercise.name} skipped due to missing equipment`);
    return false;
  }

  // Check difficulty
  const difficultyLevels: Record<Difficulty, number> = {
    [Difficulty.Beginner]: 1,
    [Difficulty.Intermediate]: 2,
    [Difficulty.Advanced]: 3,
    [Difficulty.Expert]: 4,
    [Difficulty.Elite]: 5,
    [Difficulty.Master]: 6
  };

  const userLevel = difficultyLevels[userProfile.difficulty];
  const exerciseLevel = difficultyLevels[exercise.difficulty];
  
  // Advanced users can do exercises up to one level above their level
  const isAppropriateLevel = exerciseLevel <= userLevel + 1;
  
  if (!isAppropriateLevel) {
    console.log(`Exercise ${exercise.name} skipped due to difficulty level`);
    return false;
  }

  // Check if exercise matches user's goals
  const matchesGoals = userProfile.goals.some(goal => {
    switch (goal) {
      case Goal.WeightLoss:
        return exercise.caloriesBurnedPerMinute >= 5;
      case Goal.MuscleGain:
        return exercise.primaryType === ExerciseType.Strength || 
               exercise.primaryType === ExerciseType.Power;
      case Goal.Endurance:
        return exercise.primaryType === ExerciseType.Cardio || 
               exercise.primaryType === ExerciseType.Endurance;
      case Goal.Flexibility:
        return exercise.primaryType === ExerciseType.Flexibility || 
               exercise.secondaryTypes.includes(ExerciseType.Flexibility);
      default:
        return true;
    }
  });

  if (!matchesGoals) {
    console.log(`Exercise ${exercise.name} skipped due to not matching user goals`);
    return false;
  }

  return true;
}

function calculateExerciseParameters(
  exercise: Exercise,
  profile: UserProfile,
  dayIndex: number,
  weekNumber: number = 1
): ExerciseParameters {
  const timings = exerciseTimings[exercise.primaryType];
  const isStrengthBased = [ExerciseType.Strength, ExerciseType.Power].includes(exercise.primaryType);
  
  if (isStrengthBased && timings.typicalSets) {
    // Progressive overload based on week number
    const additionalSets = Math.min(2, Math.floor((weekNumber - 1) / 2));
    const sets = Math.min(
      timings.maxSetsPerSession!,
      timings.typicalSets + additionalSets
    );

    return {
      sets,
      repsPerSet: timings.typicalReps,
      restBetweenSets: timings.restBetweenSets,
      intensity: 0.7 + (weekNumber - 1) * 0.05 // Progressive intensity increase
    };
  } else {
    // For cardio/endurance exercises, vary duration based on day of week
    const baseMinDuration = timings?.minDuration || 10;
    const baseMaxDuration = timings?.maxDuration || 30;
    
    // Longer sessions mid-week, shorter on weekends
    const durationMultiplier = dayIndex < 5 ? 1 : 0.7;
    
    return {
      duration: Math.floor(
        (baseMinDuration + (baseMaxDuration - baseMinDuration) * 0.5) * 
        durationMultiplier
      ),
      intensity: 0.7 // Base intensity for cardio
    };
  }
}

export function getExerciseDuration(
  exercise: Exercise,
  parameters: ExerciseParameters
): number {
  if (parameters.sets && parameters.repsPerSet) {
    // Calculate duration for strength/power exercises
    const timePerRep = 4; // seconds
    const totalExerciseTime = 
      (parameters.sets * parameters.repsPerSet * timePerRep + 
       (parameters.sets - 1) * (parameters.restBetweenSets || 60)) / 60;
    return Math.round(totalExerciseTime);
  }
  
  const timings = exerciseTimings[exercise.primaryType];
  if (timings.minDuration && timings.maxDuration) {
    return Math.floor((timings.minDuration + timings.maxDuration) / 2);
  }
  
  return 15; // Default duration if no specific timing is defined
}

export interface EnhancedWorkoutPlan extends BaseWorkoutPlan {}
