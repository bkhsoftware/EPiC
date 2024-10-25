import React, { useState, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { Exercise, UserProfile, WorkoutPlan, Discipline, ExerciseType, MuscleGroup, Equipment, Difficulty, Goal } from '../../types';
import { MuscleGroupCategory, muscleCategories, isInCategory, getMusclesInCategory } from '../../types/workout';
import { getExercises, getFilteredExercises } from '../../services/exerciseService';
import { calculateExerciseIntensity, getMuscleGroupBalance, isBalancedWorkout, calculateRecoveryTime, getOptimizedWorkoutDays, calculateIntensity, filterExercisesByEquipment, getTargetMuscleGroups, calculateWorkoutDuration, optimizeWorkout, BaseWorkoutPlan, EnhancedWorkoutPlan, EnhancedWorkoutDay } from '../../utils/workoutUtils';

import styles from './ProgramGenerator.module.css';

console.log('ProgramGenerator file loaded');

interface ProgramGeneratorProps {
  onGeneratePlan: (plan: EnhancedWorkoutPlan) => void;
}

const ProgramGenerator: React.FC<ProgramGeneratorProps> = ({ onGeneratePlan }) => {
  const { userProfile } = useUser();
  const [workoutPlan, setWorkoutPlan] = useState<EnhancedWorkoutPlan | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('ProgramGenerator mounted');
    console.log('Initial state:', {
      exercises: exercises.length,
      hasUserProfile: !!userProfile,
      isLoading,
      hasError: !!error
    });
  }, []);

  useEffect(() => {
    const fetchExercises = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const allExercises = await getExercises();
        setExercises(allExercises);
      } catch (err) {
        setError('Failed to fetch exercises. Please try again later.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExercises();
  }, []);

  // Define exercise distributions based on goals
  const goalDistributions: Record<Goal, Partial<Record<ExerciseType, number>>> = {
    [Goal.WeightLoss]: {
      [ExerciseType.Cardio]: 0.4,
      [ExerciseType.Strength]: 0.3,
      [ExerciseType.MetabolicConditioning]: 0.2,
      [ExerciseType.Flexibility]: 0.1
    },
    [Goal.MuscleGain]: {
      [ExerciseType.Strength]: 0.7,
      [ExerciseType.Power]: 0.1,
      [ExerciseType.Cardio]: 0.1,
      [ExerciseType.Flexibility]: 0.1
    },
    [Goal.Endurance]: {
      [ExerciseType.Cardio]: 0.5,
      [ExerciseType.Strength]: 0.2,
      [ExerciseType.Endurance]: 0.2,
      [ExerciseType.Flexibility]: 0.1
    },
    [Goal.Flexibility]: {
      [ExerciseType.Flexibility]: 0.4,
      [ExerciseType.Balance]: 0.3,
      [ExerciseType.CoreStability]: 0.2,
      [ExerciseType.Strength]: 0.1
    }
  };

  const muscleGroupSplits: Record<number, MuscleGroup[][]> = {
    2: [
      [
        MuscleGroup.Chest,
        MuscleGroup.Triceps,
        MuscleGroup.Shoulders,
        MuscleGroup.TransverseAbdominis
      ],
      [
        MuscleGroup.Back,
        MuscleGroup.Biceps,
        MuscleGroup.Quads,
        MuscleGroup.Abs
      ]
    ],
    3: [
      [
        MuscleGroup.Chest,
        MuscleGroup.Triceps,
        MuscleGroup.Shoulders
      ],
      [
        MuscleGroup.Back,
        MuscleGroup.Biceps
      ],
      [
        MuscleGroup.Quads,
        MuscleGroup.Hamstrings,
        MuscleGroup.Abs
      ]
    ],
    4: [
      [
        MuscleGroup.Chest,
        MuscleGroup.Triceps
      ],
      [
        MuscleGroup.Back,
        MuscleGroup.Biceps
      ],
      [
        MuscleGroup.Shoulders,
        MuscleGroup.Abs,
        MuscleGroup.Obliques
      ],
      [
        MuscleGroup.Quads,
        MuscleGroup.Hamstrings,
        MuscleGroup.Glutes
      ]
    ],
    5: [
      [
        MuscleGroup.Chest,
        MuscleGroup.Triceps
      ],
      [
        MuscleGroup.Back,
        MuscleGroup.Biceps
      ],
      [
        MuscleGroup.Quads,
        MuscleGroup.Hamstrings,
        MuscleGroup.Glutes
      ],
      [
        MuscleGroup.Shoulders,
        MuscleGroup.Forearms
      ],
      [
        MuscleGroup.Abs,
        MuscleGroup.Obliques,
        MuscleGroup.TransverseAbdominis
      ]
    ]
  };

  const getEffectiveTargetMuscles = (profile: UserProfile, defaultMuscles: MuscleGroup[]): MuscleGroup[] => {
    console.log('Getting target muscles:', {
      userSelected: profile.targetedMuscleGroups,
      defaultMuscles
    });
    
    // Use user-selected muscles if available, otherwise use defaults
    return profile.targetedMuscleGroups && profile.targetedMuscleGroups.length > 0
      ? profile.targetedMuscleGroups
      : defaultMuscles;
  };

  const generateProgram = async () => {
    console.log('Generate button clicked'); // Basic verification
    if (!userProfile) {
      console.log('No user profile found');
      setError('Please complete your user profile first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const workoutDays = getOptimizedWorkoutDays(userProfile);
      const baseIntensity = calculateIntensity(userProfile);
      console.log('User Profile:', userProfile);
      console.log('Available Equipment:', userProfile.availableEquipment);
      console.log('Difficulty Level:', userProfile.difficulty);
      console.log('Goals:', userProfile.goals);
      

      const plan: EnhancedWorkoutPlan = { 
        name: `Week ${1} Plan`, 
        days: [], 
        week: 1,
        intensity: baseIntensity,
        targetMuscleGroups: getEffectiveTargetMuscles(
          userProfile,
          getTargetMuscleGroups(userProfile)
        )
      };

      const availableExercises = filterExercisesByEquipment(exercises, userProfile.availableEquipment);
      console.log('Total exercises in database:', exercises.length);
      console.log('Available exercises after equipment filter:', availableExercises.length);

      const split = muscleGroupSplits[userProfile.workoutDaysPerWeek] || muscleGroupSplits[3];
      console.log('Selected muscle group split:', split);

      // Generate workout days
      for (const [dayIndex, day] of workoutDays.entries()) {
        const targetMuscles = split[dayIndex % split.length];
        console.log(`\nGenerating workout for ${day}:`);
        console.log('Target muscles:', targetMuscles);

        const dayExercises = await generateDayWorkout(
          userProfile,
          availableExercises,
          targetMuscles,
          baseIntensity,
          plan.week,
          dayIndex
        );
        
        console.log(`Exercises selected for ${day}:`, dayExercises);

        plan.days.push({ 
          dayOfWeek: day, 
          exercises: dayExercises,
          targetMuscleGroups: targetMuscles,
          totalVolume: calculateDayVolume(dayExercises)
        });
      }

      console.log('Final workout plan:', plan);
      setWorkoutPlan(plan);
      onGeneratePlan(plan);
    } catch (err) {
      setError('Failed to generate workout plan. Please try again.');
      console.error('Error generating workout plan:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const generateDayWorkout = async (
    profile: UserProfile,
    availableExercises: Exercise[],
    targetMuscles: MuscleGroup[],
    baseIntensity: number,
    week: number,
    dayIndex: number
  ): Promise<Exercise[]> => {
    console.group(`Generating workout for day ${dayIndex + 1}`);
    console.log('Available exercises:', availableExercises.length);
    console.log('Target muscles:', targetMuscles);
    console.log('User difficulty:', profile.difficulty);
    const dayExercises: Exercise[] = [];
    const distribution = goalDistributions[profile.goals[0]];
    const totalDuration = calculateWorkoutDuration(profile);
    
    // Log exercise difficulties distribution
    const difficultyCount = availableExercises.reduce((acc, ex) => {
      acc[ex.difficulty] = (acc[ex.difficulty] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    console.log('Exercise difficulties:', difficultyCount);
    console.groupEnd();

    // Start with compound exercises for target muscles
    const compoundExercises = selectCompoundExercises(
      availableExercises,
      targetMuscles,
      profile.difficulty
    );

    // Add compound movements first
    for (const exercise of compoundExercises) {
      if (isBalancedWorkout(dayExercises, exercise)) {
        const progressedExercise = calculateExerciseIntensity(
          exercise,
          baseIntensity,
          week,
          dayIndex
        );
        dayExercises.push(progressedExercise);
      }
    }

    // Add isolation exercises for remaining volume
    const isolationExercises = selectIsolationExercises(
      availableExercises,
      targetMuscles,
      profile.difficulty
    );

    for (const exercise of isolationExercises) {
      if (getTotalWorkoutDuration(dayExercises) >= totalDuration) break;
      
      if (isBalancedWorkout(dayExercises, exercise)) {
        const progressedExercise = calculateExerciseIntensity(
          exercise,
          baseIntensity,
          week,
          dayIndex
        );
        dayExercises.push(progressedExercise);
      }
    }

    // Add cardio based on goals
    const cardioRatio = distribution[ExerciseType.Cardio];
    if (cardioRatio && cardioRatio > 0) {
      const cardioExercise = await selectCardioExercise(
        availableExercises,
        profile,
        cardioRatio * totalDuration
      );
      if (cardioExercise) {
        dayExercises.push(cardioExercise);
      }
    }

    // Add flexibility/mobility work
    const mobilityExercise = selectMobilityExercise(availableExercises, targetMuscles);
    if (mobilityExercise) {
      dayExercises.push(mobilityExercise);
    }

    return optimizeWorkout(dayExercises, profile);
  };

  const selectCompoundExercises = (
    exercises: Exercise[],
    targetMuscles: MuscleGroup[],
    difficulty: Difficulty
  ): Exercise[] => {
    const filtered = exercises.filter(exercise => 
      exercise.secondaryMuscleGroups.length >= 2 &&
      (targetMuscles.includes(exercise.primaryMuscleGroup) ||
       exercise.secondaryMuscleGroups.some(mg => targetMuscles.includes(mg))) &&
      exercise.difficulty === difficulty
    );

    console.log('Compound exercises filter results:', {
      total: exercises.length,
      afterFilter: filtered.length,
      difficulty: difficulty,
      targetMuscles: targetMuscles
    });

    return filtered
      .sort((a, b) => b.secondaryMuscleGroups.length - a.secondaryMuscleGroups.length)
      .slice(0, 2);
  };

  const selectIsolationExercises = (
    exercises: Exercise[],
    targetMuscles: MuscleGroup[],
    difficulty: Difficulty
  ): Exercise[] => {
    const filtered = exercises.filter(exercise => 
      exercise.secondaryMuscleGroups.length < 2 &&
      targetMuscles.includes(exercise.primaryMuscleGroup) &&
      exercise.difficulty === difficulty
    );

    console.log('Isolation exercises filter results:', {
      total: exercises.length,
      afterFilter: filtered.length,
      difficulty: difficulty,
      targetMuscles: targetMuscles
    });

    return filtered
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  };

  const selectCardioExercise = async (
    exercises: Exercise[],
    profile: UserProfile,
    duration: number
  ): Promise<Exercise | null> => {
    const cardioExercises = exercises.filter(ex => 
      ex.primaryType === ExerciseType.Cardio &&
      ex.difficulty === profile.difficulty
    );

    if (cardioExercises.length === 0) return null;

    const selected = cardioExercises[Math.floor(Math.random() * cardioExercises.length)];
    selected.durationInMinutes = Math.round(duration);
    return selected;
  };

  const selectMobilityExercise = (
    exercises: Exercise[],
    targetMuscles: MuscleGroup[]
  ): Exercise | null => {
    const mobilityExercises = exercises.filter(ex => 
      ex.primaryType === ExerciseType.Flexibility &&
      targetMuscles.includes(ex.primaryMuscleGroup)
    );

    return mobilityExercises.length > 0 
      ? mobilityExercises[Math.floor(Math.random() * mobilityExercises.length)]
      : null;
  };

  const getTotalWorkoutDuration = (exercises: Exercise[]): number => {
    return exercises.reduce((total, ex) => total + ex.durationInMinutes, 0);
  };

  const calculateDayVolume = (exercises: Exercise[]): number => {
    return exercises.reduce((total, ex) => 
      total + (ex.durationInMinutes * ex.caloriesBurnedPerMinute), 0
    );
  };

return (
  <div>
    <div id="debug" style={{ padding: '10px', margin: '10px', border: '1px solid red' }}>
      User Profile: {userProfile ? 'Yes' : 'No'}<br />
      Exercises Loaded: {exercises.length}<br />
      Is Loading: {isLoading ? 'Yes' : 'No'}<br />
      Has Error: {error ? 'Yes' : 'No'}<br />
    </div>
      <h2>Program Generator</h2>
      {error && <div className={styles.error}>{error}</div>}
      {isLoading ? (
        <p>Loading...</p>
      ) : userProfile ? (
        <>
          <p>Generate a workout plan based on your profile:</p>
          <button onClick={generateProgram} disabled={isLoading} className={styles.generateButton}>
            {isLoading ? 'Generating...' : 'Generate Workout Plan'}
          </button>
          {workoutPlan && (
            <div className={styles.workoutPlan}>
              <h3>Your Workout Plan - Week {workoutPlan.week}</h3>
              {workoutPlan.days.map((day, index) => (
                <div key={index} className={styles.workoutDay}>
                  <h4>{day.dayOfWeek}</h4>
                  <ul>
                    {day.exercises.map((exercise, eIndex) => (
                      <li key={eIndex} className={styles.exerciseItem}>
                        <strong>{exercise.name}</strong> - {exercise.description}
                        <br />
                        Primary Muscle Group: {exercise.primaryMuscleGroup}
                        <br />
                        Secondary Muscle Groups: {exercise.secondaryMuscleGroups.join(', ')}
                        <br />
                        Equipment: {exercise.requiredEquipment.join(', ') || 'None'}
                        <br />
                        Duration: {exercise.durationInMinutes} minutes
                        <br />
                        Calories Burned: {exercise.caloriesBurnedPerMinute * exercise.durationInMinutes}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <p>Please complete your user profile to generate a workout plan.</p>
      )}
    </div>
  );
};

export default ProgramGenerator;
