import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { Exercise } from '../types/Exercise';
import { getFilteredExercises } from '../services/exerciseService';
import WorkoutPlanManager from '../components/ExerciseProgrammer/WorkoutPlanManager';
import styles from './ExerciseProgrammer.module.css';

interface WorkoutDay {
  dayOfWeek: string;
  exercises: Exercise[];
}

interface WorkoutPlan {
  id: string;
  name: string;
  days: WorkoutDay[];
  week: number;
}

const ExerciseProgrammer: React.FC = () => {
  const { userProfile } = useUser();
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);

  const generateProgram = async () => {
    if (!userProfile) {
      alert('Please complete your user profile first');
      return;
    }

    const workoutDays = ['Monday', 'Wednesday', 'Friday']; // This can be customized based on user preferences
    const plan: WorkoutPlan = { id: '', name: '', days: [], week: 1 };

    for (const day of workoutDays) {
      const dayExercises = await selectExercisesForDay(userProfile);
      plan.days.push({ dayOfWeek: day, exercises: dayExercises });
    }

    setWorkoutPlan(plan);
  };

  const selectExercisesForDay = async (profile: typeof userProfile): Promise<Exercise[]> => {
    const exercisesForDay: Exercise[] = [];
    
    // Select a cardio exercise
    const cardioExercise = await getFilteredExercises({ type: 'cardio', difficulty: profile.fitnessLevel });
    if (cardioExercise.length > 0) exercisesForDay.push(cardioExercise[Math.floor(Math.random() * cardioExercise.length)]);

    // Select strength exercises
    const strengthExercises = await getFilteredExercises({ type: 'strength', difficulty: profile.fitnessLevel });
    for (let i = 0; i < 3 && i < strengthExercises.length; i++) {
      exercisesForDay.push(strengthExercises[i]);
    }

    // Select a flexibility exercise
    const flexibilityExercise = await getFilteredExercises({ type: 'flexibility', difficulty: profile.fitnessLevel });
    if (flexibilityExercise.length > 0) exercisesForDay.push(flexibilityExercise[Math.floor(Math.random() * flexibilityExercise.length)]);

    return exercisesForDay;
  };

  const handleLoadPlan = (plan: WorkoutPlan) => {
    setWorkoutPlan(plan);
  };

  return (
    <div className={styles.container}>
      <h2>Exercise Programmer</h2>
      {userProfile ? (
        <>
          <p>Generate a workout plan based on your profile:</p>
          <button onClick={generateProgram} className={styles.generateButton}>Generate Workout Plan</button>
          {workoutPlan && (
            <div className={styles.workoutPlan}>
              <h3>Your Workout Plan - Week {workoutPlan.week}</h3>
              {workoutPlan.days.map((day, index) => (
                <div key={index} className={styles.workoutDay}>
                  <h4>{day.dayOfWeek}</h4>
                  <ul>
                    {day.exercises.map((exercise, eIndex) => (
                      <li key={eIndex} className={styles.exercise}>
                        <strong>{exercise.name}</strong> - {exercise.description}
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
          <WorkoutPlanManager currentPlan={workoutPlan} onLoadPlan={handleLoadPlan} />
        </>
      ) : (
        <p>Please complete your user profile to generate a workout plan.</p>
      )}
    </div>
  );
};

export default ExerciseProgrammer;
