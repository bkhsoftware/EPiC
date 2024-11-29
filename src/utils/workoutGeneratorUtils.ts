import { 
  Exercise, 
  ExerciseType, 
  MuscleGroup, 
  UserProfile, 
  Difficulty,
  ExerciseParameters
} from '../types';

export function isStrengthExercise(exercise: Exercise): boolean {
  return exercise.primaryType === ExerciseType.Strength || 
         exercise.primaryType === ExerciseType.Power;
}

export function isCardioExercise(exercise: Exercise): boolean {
  return exercise.primaryType === ExerciseType.Cardio || 
         exercise.primaryType === ExerciseType.HIIT ||
         exercise.primaryType === ExerciseType.Endurance;
}

export function matchesTargets(exercise: Exercise, targets: MuscleGroup[]): boolean {
  return targets.includes(exercise.primaryMuscleGroup) ||
         exercise.secondaryMuscleGroups.some(mg => targets.includes(mg));
}

export function getDayTargetMuscles(
  allTargets: MuscleGroup[],
  dayIndex: number,
  varietyPreference: number
): MuscleGroup[] {
  if (varietyPreference < 0.3) {
    // Low variety - use all targets every day
    return allTargets;
  }
  
  if (varietyPreference > 0.7) {
    // High variety - rotate targets
    const musclesPerDay = Math.max(2, Math.ceil(allTargets.length / 7));
    const start = (dayIndex * musclesPerDay) % allTargets.length;
    return allTargets.slice(start, start + musclesPerDay);
  }
  
  // Medium variety - overlap targets
  const musclesPerDay = Math.max(3, Math.ceil(allTargets.length / 4));
  const start = (dayIndex * Math.floor(musclesPerDay / 2)) % allTargets.length;
  return allTargets.slice(start, start + musclesPerDay);
}

export function calculateExerciseDuration(exercise: Exercise, params: ExerciseParameters): number {
  if (params.duration) {
    return params.duration;
  }

  if (isStrengthExercise(exercise) && params.sets && params.repsPerSet && params.restBetweenSets) {
    const timePerRep = 4; // seconds
    const totalExerciseTime = 
      (params.sets * params.repsPerSet * timePerRep + 
       (params.sets - 1) * params.restBetweenSets) / 60;
    return Math.round(totalExerciseTime);
  }

  return exercise.durationInMinutes;
}
