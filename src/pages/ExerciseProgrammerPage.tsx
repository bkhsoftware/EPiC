import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { WorkoutPlan, Exercise, MuscleGroup } from '../types';
import { getExercises } from '../services/exerciseService';
import ProgramGenerator from '../components/ExerciseProgrammer/ProgramGenerator';
import WorkoutPlanManager from '../components/ExerciseProgrammer/WorkoutPlanManager';
import ErrorBoundary from '../components/common/ErrorBoundary';

const ExerciseProgrammerPage: React.FC = () => {
  const { userProfile } = useUser();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [targetMuscleGroups, setTargetMuscleGroups] = useState<MuscleGroup[]>([]);

  useEffect(() => {
    const loadExercises = async () => {
      const loadedExercises = await getExercises();
      setExercises(loadedExercises);
    };
    loadExercises();
  }, []);

  const handleGeneratePlan = (plan: WorkoutPlan) => {
    setWorkoutPlan(plan);
  };

  if (!userProfile) {
    return <p>Please complete your user profile to generate a workout plan.</p>;
  }

  return (
    <div className="container mx-auto px-4">
      <ErrorBoundary>
        <ProgramGenerator
          exercises={exercises}
          userProfile={userProfile}
          targetMuscleGroups={targetMuscleGroups}
          onGeneratePlan={handleGeneratePlan}
        />
        <WorkoutPlanManager 
          currentPlan={workoutPlan}
          onLoadPlan={handleGeneratePlan} 
        />
      </ErrorBoundary>
    </div>
  );
};

export default ExerciseProgrammerPage;
