// src/components/ExerciseProgrammer/workoutPlanGenerator.ts

import { Exercise, UserProfile, WorkoutPlan, MuscleGroup } from '../../types';
import { 
  calculateIntensity,
  getOptimizedWorkoutDays,
  filterExercisesByEquipment,
  getTargetMuscleGroups,
  calculateWorkoutDuration,
  optimizeWorkout,
} from '../../utils/workoutUtils';

interface GeneratorResult {
  plan: WorkoutPlan;
  debug: any;
}

// Add case-insensitive comparison helper
const muscleGroupMatches = (a: string, b: string): boolean => {
  return normalizeMuscleGroup(a) === normalizeMuscleGroup(b);
};

const normalizeMuscleGroup = (muscleGroup: string): string => {
  return muscleGroup.toLowerCase().replace(/\s+/g, '');
};

export async function generateWorkoutPlan(
  exercises: Exercise[],
  userProfile: UserProfile,
  selectedMuscleGroups: MuscleGroup[]
): Promise<GeneratorResult> {
  const debug: any = {};

  // Get workout days
  const workoutDays = getOptimizedWorkoutDays(userProfile);
  debug.workoutDays = workoutDays;

  // Calculate base intensity
  const baseIntensity = calculateIntensity(userProfile);
  debug.baseIntensity = baseIntensity;

  // Filter available exercises based on equipment
  const normalizedEquipment = userProfile.availableEquipment.map(eq => {
    return eq as any; // Equipment type conversion handled elsewhere
  });

  let availableExercises = filterExercisesByEquipment(exercises, normalizedEquipment);
  debug.availableExercises = availableExercises.length;
  debug.availableExerciseNames = availableExercises.map(e => e.name);

  // Default workout split if no specific muscles are selected
  const defaultSplit = [
    [MuscleGroup.Chest, MuscleGroup.Triceps],
    [MuscleGroup.Back, MuscleGroup.Biceps],
    [MuscleGroup.Quads, MuscleGroup.Hamstrings, MuscleGroup.Glutes],
    [MuscleGroup.Shoulders, MuscleGroup.Abs],
    [MuscleGroup.Back, MuscleGroup.Biceps],
    [MuscleGroup.Quads, MuscleGroup.Hamstrings, MuscleGroup.Glutes],
    [MuscleGroup.FullBody]
  ];

  // Determine muscle groups for the program
  const muscleGroups = selectedMuscleGroups.length > 0 ? selectedMuscleGroups : defaultSplit[0];

  // Create muscle group chunks for each day
  const musclesPerDay = Math.max(2, Math.ceil(muscleGroups.length / workoutDays.length));
  const muscleGroupChunks = [];
  
  for (let i = 0; i < muscleGroups.length; i += musclesPerDay) {
    muscleGroupChunks.push(muscleGroups.slice(i, i + musclesPerDay));
  }

  // Ensure we have enough chunks for all days
  while (muscleGroupChunks.length < workoutDays.length) {
    muscleGroupChunks.push([MuscleGroup.FullBody]);
  }

  const plan: WorkoutPlan = {
    name: `${userProfile.name}'s Workout Plan`,
    days: [],
    week: 1,
    intensity: baseIntensity,
    targetMuscleGroups: Array.isArray(muscleGroups) ? muscleGroups : [muscleGroups]
  };

  // Generate workouts for each day
  for (let i = 0; i < workoutDays.length; i++) {
    const dayOfWeek = workoutDays[i];
    const dayTargets = selectedMuscleGroups.length > 0 
      ? muscleGroupChunks[i % muscleGroupChunks.length]
      : defaultSplit[i % defaultSplit.length];
    
    debug[`day${i}Targets`] = dayTargets;

    const dayExercises = await generateDayWorkout(
      userProfile,
      availableExercises,
      dayTargets,
      baseIntensity
    );

    debug[`day${i}Exercises`] = dayExercises.map(e => e.name);

    if (dayExercises.length > 0) {
      plan.days.push({
        dayOfWeek,
        exercises: dayExercises,
        targetMuscleGroups: dayTargets,
        totalVolume: calculateDayVolume(dayExercises)
      });
    }
  }

  debug.finalPlan = {
    totalDays: plan.days.length,
    exercisesPerDay: plan.days.map(d => d.exercises.length)
  };

  return { plan, debug };
}

function getDailyMuscleTargets(
  targetMuscles: MuscleGroup[], 
  dayIndex: number
): MuscleGroup[] {
  // Distribute target muscles across days
  const musclesPerDay = Math.max(2, Math.ceil(targetMuscles.length / 7));
  const start = (dayIndex * musclesPerDay) % targetMuscles.length;
  const end = start + musclesPerDay;
  
  return targetMuscles.slice(start, end);
}

async function generateDayWorkout(
  profile: UserProfile,
  availableExercises: Exercise[],
  targetMuscles: MuscleGroup[],
  baseIntensity: number
): Promise<Exercise[]> {
  const duration = calculateWorkoutDuration(profile);
  const dayExercises: Exercise[] = [];

  console.log('Generating workout for targets:', targetMuscles);
  
  // Log the normalized target muscles
  const normalizedTargets = targetMuscles.map(normalizeMuscleGroup);
  console.log('Normalized targets:', normalizedTargets);

  // Filter exercises for target muscles with detailed logging
  const muscleExercises = availableExercises.filter(exercise => {
    const normalizedPrimary = normalizeMuscleGroup(exercise.primaryMuscleGroup);
    const normalizedSecondary = exercise.secondaryMuscleGroups.map(normalizeMuscleGroup);

    const primaryMatch = normalizedTargets.includes(normalizedPrimary);
    const secondaryMatch = normalizedSecondary.some(mg => normalizedTargets.includes(mg));

    console.log(`Exercise ${exercise.name} matching:`, {
      primaryMuscle: exercise.primaryMuscleGroup,
      normalizedPrimary,
      secondaryMuscles: exercise.secondaryMuscleGroups,
      normalizedSecondary,
      primaryMatch,
      secondaryMatch,
      targets: targetMuscles
    });

    return primaryMatch || secondaryMatch;
  });

  console.log('Matched exercises:', muscleExercises.map(e => e.name));

  if (muscleExercises.length === 0) {
    console.log('No exercises found for muscle groups:', targetMuscles);
    // Fallback to using any exercises that work these muscles as secondary
    const fallbackExercises = availableExercises.filter(exercise =>
      exercise.secondaryMuscleGroups.some(mg => 
        targetMuscles.some(target => muscleGroupMatches(mg, target))
      )
    ).slice(0, 3);

    console.log('Fallback exercises:', fallbackExercises.map(e => e.name));
    
    fallbackExercises.forEach(exercise => {
      dayExercises.push({
        ...exercise,
        durationInMinutes: Math.round(duration / fallbackExercises.length)
      });
    });
    
    return dayExercises;
  }

  // Prioritize exercises that target multiple selected muscles
  const prioritizedExercises = muscleExercises
    .map(exercise => {
      const primaryMatchCount = targetMuscles.filter(target => 
        muscleGroupMatches(target, exercise.primaryMuscleGroup)
      ).length;
      
      const secondaryMatchCount = exercise.secondaryMuscleGroups.reduce((count, mg) =>
        count + targetMuscles.filter(target => muscleGroupMatches(target, mg)).length, 0
      );

      return {
        exercise,
        matchScore: primaryMatchCount * 2 + secondaryMatchCount
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  // Select the top exercises
  const selectedExercises = prioritizedExercises
    .slice(0, 4)
    .map(({ exercise }) => exercise);

  // Add selected exercises with appropriate durations
  selectedExercises.forEach((exercise, index) => {
    dayExercises.push({
      ...exercise,
      durationInMinutes: Math.round(duration * (index < 2 ? 0.3 : 0.2))
    });
  });

  return dayExercises;
}

function calculateDayVolume(exercises: Exercise[]): number {
  return exercises.reduce((total, ex) => 
    total + (ex.durationInMinutes * ex.caloriesBurnedPerMinute), 0
  );
}
