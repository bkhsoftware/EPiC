import { Exercise, UserProfile, WorkoutPlan, MuscleGroup, ExerciseType, Goal, Difficulty } from '../../types';
import { 
  calculateExerciseDuration,
  calculateIntensity,
  getOptimizedWorkoutDays,
  filterExercisesByEquipment,
  getTargetMuscleGroups,
  formatExerciseInstructions,
  getExerciseDuration,
  ExerciseParameters,
  ExerciseTimings,
  exerciseTimings
} from '../../utils/workoutUtils';

const DEBUG = true;
const log = (...args: any[]) => {
  if (DEBUG) console.log(...args);
};

interface GeneratorResult {
  plan: WorkoutPlan;
  debug: any;
}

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

interface GeneratorResult {
  plan: WorkoutPlan;
  debug: any;
}

export async function generateWorkoutPlan(
  exercises: Exercise[],
  userProfile: UserProfile,
  selectedMuscleGroups: MuscleGroup[]
): Promise<GeneratorResult> {
  const debug: any = {
    userProfile,
    selectedMuscleGroups: selectedMuscleGroups.map(mg => mg.toString()),
    totalAvailableExercises: exercises.length,
    exerciseDetails: exercises.map(e => ({
      name: e.name,
      primaryMuscle: e.primaryMuscleGroup,
      secondaryMuscles: e.secondaryMuscleGroups,
      type: e.primaryType,
      difficulty: e.difficulty
    }))
  };

  console.log('Starting workout plan generation');
  console.log('User profile:', userProfile);
  console.log('Selected muscle groups:', selectedMuscleGroups);

  // Get workout days
  const workoutDays = getOptimizedWorkoutDays(userProfile);
  debug.workoutDays = workoutDays;

  // Calculate base intensity
  const baseIntensity = calculateIntensity(userProfile);
  debug.baseIntensity = baseIntensity;

  // Filter available exercises based on equipment
  let availableExercises = filterExercisesByEquipment(exercises, userProfile.availableEquipment);
  debug.availableExercises = availableExercises.length;
  debug.availableExerciseNames = availableExercises.map(e => e.name);

  console.log('Filtered exercises by equipment:', {
    total: availableExercises.length,
    exercises: availableExercises.map(e => ({
      name: e.name,
      primaryMuscle: e.primaryMuscleGroup,
      secondaryMuscles: e.secondaryMuscleGroups,
      type: e.primaryType,
      difficulty: e.difficulty
    }))
  });

  // Use selected muscle groups or default to a balanced split
  const muscleGroups = selectedMuscleGroups.length > 0 ? selectedMuscleGroups : [
    MuscleGroup.FullBody,
    MuscleGroup.Chest,
    MuscleGroup.Back,
    MuscleGroup.Quads,
    MuscleGroup.Hamstrings,
    MuscleGroup.Glutes,
    MuscleGroup.Abs,
    MuscleGroup.Obliques,
    MuscleGroup.TransverseAbdominis
  ];

  console.log('Using muscle groups:', muscleGroups);

  // Create muscle group chunks for each day
  const musclesPerDay = Math.max(2, Math.ceil(muscleGroups.length / workoutDays.length));
  const muscleGroupChunks = [];
  
  for (let i = 0; i < muscleGroups.length; i += musclesPerDay) {
    muscleGroupChunks.push(muscleGroups.slice(i, i + musclesPerDay));
  }

  // Ensure we have chunks for all days
  while (muscleGroupChunks.length < workoutDays.length) {
    muscleGroupChunks.push([MuscleGroup.FullBody]);
  }

  console.log('Muscle group chunks:', muscleGroupChunks);

  const plan: WorkoutPlan = {
    name: `${userProfile.name}'s Workout Plan`,
    days: [],
    week: 1,
    intensity: baseIntensity,
    targetMuscleGroups: muscleGroups
  };

  // Generate workouts for each day
  for (let i = 0; i < workoutDays.length; i++) {
    const dayOfWeek = workoutDays[i];
    const dayTargets = muscleGroupChunks[i % muscleGroupChunks.length];
    
    console.log(`\nGenerating workout for ${dayOfWeek}:`, {
      dayIndex: i,
      targets: dayTargets
    });

    debug[`day${i}Targets`] = dayTargets;

  const dayExercises = await generateDayWorkout(
    userProfile,
    availableExercises,
    dayTargets,
    baseIntensity,
    i,
    plan.days,
    debug
  );

    console.log(`Generated exercises for ${dayOfWeek}:`, {
      count: dayExercises.length,
      exercises: dayExercises.map(e => e.name)
    });

    debug[`day${i}Exercises`] = dayExercises.map(e => e.name);

    if (dayExercises.length > 0) {
      plan.days.push({
        dayOfWeek,
        exercises: dayExercises,
        targetMuscleGroups: dayTargets,
        totalVolume: calculateDayVolume(dayExercises, userProfile)
      });
    } else {
      console.log(`WARNING: No exercises generated for ${dayOfWeek}`);
    }
  }

  console.log('\nFinal plan:', {
    totalDays: plan.days.length,
    daysWithExercises: plan.days.filter(d => d.exercises.length > 0).length,
    exercisesPerDay: plan.days.map(d => ({
      day: d.dayOfWeek,
      count: d.exercises.length
    }))
  });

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

async function generateDayWorkout(
  profile: UserProfile,
  availableExercises: Exercise[],
  targetMuscles: MuscleGroup[],
  baseIntensity: number,
  dayIndex: number,
  previousDays: Array<{
    dayOfWeek: string;
    exercises: Exercise[];
    targetMuscleGroups: MuscleGroup[];
    totalVolume: number;
  }> = [],
  debug: any
): Promise<Exercise[]> {
  const dayExercises: Exercise[] = [];
  let remainingDuration = calculateTotalWorkoutDuration(profile);

  // Normalize muscle group names for comparison
  const normalizeMuscleName = (name: string): string => 
    name.toLowerCase().replace(/[\s-_]+/g, '');

  const normalizedTargets = targetMuscles.map(normalizeMuscleName);
  
  debug[`day${dayIndex}Details`] = {
    targetMuscles,
    normalizedTargets,
    availableExercisesCount: availableExercises.length
  };

  // Filter exercises
  const filteredExercises = availableExercises.filter(exercise => {
    const primaryNormalized = normalizeMuscleName(exercise.primaryMuscleGroup);
    const secondaryNormalized = exercise.secondaryMuscleGroups.map(normalizeMuscleName);

    const matchesPrimary = normalizedTargets.includes(primaryNormalized);
    const matchesSecondary = secondaryNormalized.some(muscle => 
      normalizedTargets.includes(muscle)
    );
    const isFullBody = normalizedTargets.includes('fullbody') && 
                      (primaryNormalized === 'fullbody' || exercise.secondaryMuscleGroups.length >= 3);

    // Add filtering details to debug
    if (!debug[`day${dayIndex}Filtering`]) {
      debug[`day${dayIndex}Filtering`] = [];
    }
    debug[`day${dayIndex}Filtering`].push({
      exercise: exercise.name,
      primaryMuscle: primaryNormalized,
      secondaryMuscles: secondaryNormalized,
      matchesPrimary,
      matchesSecondary,
      isFullBody,
      passed: matchesPrimary || matchesSecondary || isFullBody
    });

    return matchesPrimary || matchesSecondary || isFullBody;
  });

  debug[`day${dayIndex}FilteredExercises`] = {
    before: availableExercises.length,
    after: filteredExercises.length,
    matches: filteredExercises.map(e => e.name)
  };

  // Sort exercises by type
  const sortedExercises = filteredExercises.sort((a, b) => {
    const priorityA = typeOrder[a.primaryType] ?? 99;
    const priorityB = typeOrder[b.primaryType] ?? 99;
    return priorityA - priorityB;
  });

  // Add exercises while respecting time constraints
  for (const exercise of sortedExercises) {
    const timing = exerciseTimings[exercise.primaryType] as ExerciseTimings | undefined;
    if (!timing) {
      if (!debug[`day${dayIndex}TimingIssues`]) {
        debug[`day${dayIndex}TimingIssues`] = [];
      }
      debug[`day${dayIndex}TimingIssues`].push({
        exercise: exercise.name,
        type: exercise.primaryType
      });
      continue;
    }

    const duration = getExerciseDuration(exercise, {
      ...timing,
      intensity: baseIntensity * (timing.intensity || 1)
    });
    
    if (!debug[`day${dayIndex}ExerciseConsideration`]) {
      debug[`day${dayIndex}ExerciseConsideration`] = [];
    }
    debug[`day${dayIndex}ExerciseConsideration`].push({
      exercise: exercise.name,
      duration,
      remainingDuration,
      exerciseCount: dayExercises.length,
      canAdd: duration <= remainingDuration && dayExercises.length < 4
    });

    if (duration <= remainingDuration && dayExercises.length < 4) {
      dayExercises.push({
        ...exercise,
        durationInMinutes: duration
      });
      remainingDuration -= duration;
    }

    if (dayExercises.length >= 4 || remainingDuration <= 5) break;
  }

  debug[`day${dayIndex}FinalExercises`] = {
    count: dayExercises.length,
    exercises: dayExercises.map(e => e.name)
  };

  return dayExercises;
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
