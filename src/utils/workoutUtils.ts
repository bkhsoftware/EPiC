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

export interface EnhancedWorkoutPlan extends BaseWorkoutPlan {}
