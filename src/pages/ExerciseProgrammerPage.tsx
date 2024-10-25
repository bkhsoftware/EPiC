import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import ProgramGenerator from '../components/ExerciseProgrammer/ProgramGenerator';
import WorkoutPlanManager from '../components/ExerciseProgrammer/WorkoutPlanManager';
import { WorkoutPlan } from '../types';
import styles from './ExerciseProgrammerPage.module.css';
import ErrorBoundary from '../components/common/ErrorBoundary';

const ExerciseProgrammerPage: React.FC = () => {
  const { userProfile, isLoading, error } = useUser();
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);

  const handleGeneratePlan = (plan: WorkoutPlan) => {
    setWorkoutPlan(plan);
  };

  return (
    <div className={styles.container}>
      {userProfile ? (
        <>
          <ErrorBoundary>
            <ProgramGenerator onGeneratePlan={handleGeneratePlan} />
            <WorkoutPlanManager 
              currentPlan={workoutPlan}
              onLoadPlan={handleGeneratePlan} 
            />
          </ErrorBoundary>
        </>
      ) : (
        <p>Please complete your user profile to generate a workout plan.</p>
      )}
    </div>
  );
};

export default ExerciseProgrammerPage;
