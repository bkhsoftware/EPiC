import React, { useState, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { Exercise, UserProfile, WorkoutPlan, Discipline, ExerciseType, MuscleGroup, Equipment, Difficulty } from '../../types';
import { getExercises, getFilteredExercises } from '../../services/exerciseService';
import styles from './ProgramGenerator.module.css';

interface ProgramGeneratorProps {
  onGeneratePlan: (plan: WorkoutPlan) => void;
}

const ProgramGenerator: React.FC<ProgramGeneratorProps> = ({ onGeneratePlan }) => {
  const { userProfile } = useUser();
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const generateProgram = async () => {
    if (!userProfile) {
      setError('Please complete your user profile first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const workoutDays = getWorkoutDays(userProfile.workoutDaysPerWeek);
      const plan: WorkoutPlan = { name: `Week ${1} Plan`, days: [], week: 1 };

      for (const day of workoutDays) {
        const dayExercises = await selectExercisesForDay(userProfile, exercises, plan.week);
        plan.days.push({ dayOfWeek: day, exercises: dayExercises });
      }

      setWorkoutPlan(plan);
      onGeneratePlan(plan);
    } catch (err) {
      setError('Failed to generate workout plan. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getWorkoutDays = (daysPerWeek: number): string[] => {
    const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return allDays.slice(0, daysPerWeek);
  };

  const selectExercisesForDay = async (
    profile: UserProfile, 
    allExercises: Exercise[], 
    week: number
  ): Promise<Exercise[]> => {
    const exercisesForDay: Exercise[] = [];
    const usedMuscleGroups: MuscleGroup[] = [];
   
    // Filter exercises based on available equipment
    const availableExercises = allExercises.filter(exercise => 
      exercise.requiredEquipment.every((eq) => profile.availableEquipment.includes(eq))
    );

    // Select a cardio exercise
    const cardioExercise = await getFilteredExercises({ 
      primaryType: ExerciseType.Cardio, 
      difficulty: profile.difficulty as Difficulty,
      requiredEquipment: profile.availableEquipment as Equipment[]
    });
    if (cardioExercise.length > 0) {
      const selected = cardioExercise[Math.floor(Math.random() * cardioExercise.length)];
      exercisesForDay.push(progressExercise(selected, week));
    }

    // Select strength exercises
    const strengthExercises = await getFilteredExercises({ 
      primaryType: ExerciseType.Strength, 
      difficulty: profile.difficulty as Difficulty,
      requiredEquipment: profile.availableEquipment as Equipment[]
    });
    for (let i = 0; i < 3 && strengthExercises.length > 0; i++) {
      const balancedExercise = selectBalancedExercise(strengthExercises, usedMuscleGroups);
      if (balancedExercise) {
        exercisesForDay.push(progressExercise(balancedExercise, week));
        usedMuscleGroups.push(balancedExercise.primaryMuscleGroup);
        usedMuscleGroups.push(...balancedExercise.secondaryMuscleGroups);
      }
    }

    // Select a flexibility exercise
    const flexibilityExercise = await getFilteredExercises({ 
      primaryType: ExerciseType.Flexibility, 
      difficulty: profile.difficulty as Difficulty,
      requiredEquipment: profile.availableEquipment as Equipment[]
    });
    if (flexibilityExercise.length > 0) {
      const selected = flexibilityExercise[Math.floor(Math.random() * flexibilityExercise.length)];
      exercisesForDay.push(progressExercise(selected, week));
    }

    return exercisesForDay;
  };

  const selectBalancedExercise = (exercises: Exercise[], usedMuscleGroups: MuscleGroup[]): Exercise | null => {
    const unusedExercises = exercises.filter(exercise => 
      !usedMuscleGroups.includes(exercise.primaryMuscleGroup) &&
      !exercise.secondaryMuscleGroups.some(group => usedMuscleGroups.includes(group))
    );
    
    if (unusedExercises.length > 0) {
      return unusedExercises[Math.floor(Math.random() * unusedExercises.length)];
    }
    
    return exercises[Math.floor(Math.random() * exercises.length)];
  };

  const progressExercise = (exercise: Exercise, week: number): Exercise => {
    const progressionRate = 0.05; // 5% increase per week
    const progressedExercise = { ...exercise };
    
    progressedExercise.durationInMinutes = Math.round(exercise.durationInMinutes * (1 + progressionRate * (week - 1)));
    progressedExercise.caloriesBurnedPerMinute = Math.round(exercise.caloriesBurnedPerMinute * (1 + progressionRate * (week - 1)));
    
    return progressedExercise;
  };

  return (
    <div>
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
