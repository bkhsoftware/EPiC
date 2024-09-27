import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import ProgramGenerator from '../components/ExerciseProgrammer/ProgramGenerator';
import WorkoutPlanManager from '../components/ExerciseProgrammer/WorkoutPlanManager';
import { WorkoutPlan } from '../types';
import styles from './ExerciseProgrammerPage.module.css';

const ExerciseProgrammerPage: React.FC = () => {
  const { userProfile, isLoading, error } = useUser();
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);

  const handleGeneratePlan = (plan: WorkoutPlan) => {
    setWorkoutPlan(plan);
  };

  const handleLoadPlan = (plan: WorkoutPlan) => {
    setWorkoutPlan(plan);
  };

  if (isLoading) {
    return <div>Loading user profile...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className={styles.container}>
      <h2>Exercise Programmer</h2>
      {userProfile ? (
        <>
          <ProgramGenerator onGeneratePlan={handleGeneratePlan} />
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
          <WorkoutPlanManager 
            currentPlan={workoutPlan}
            onLoadPlan={handleLoadPlan} 
          />
        </>
      ) : (
        <p>Please complete your user profile to generate a workout plan.</p>
      )}
    </div>
  );
};

export default ExerciseProgrammerPage;
