import React, { useState, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { Exercise, MuscleGroup, WorkoutPlan } from '../../types';
import { getExercises } from '../../services/exerciseService';
import MuscleGroupSelector from './MuscleGroupSelector';
import WorkoutDisplay from './WorkoutDisplay';
import { generateWorkoutPlan } from './workoutPlanGenerator'; // We'll create this next
import styles from './ProgramGenerator.module.css';

interface ProgramGeneratorProps {
  onGeneratePlan: (plan: WorkoutPlan) => void;
}

const ProgramGenerator: React.FC<ProgramGeneratorProps> = ({ onGeneratePlan }) => {
  const { userProfile } = useUser();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [targetMuscleGroups, setTargetMuscleGroups] = useState<MuscleGroup[]>([]);
  const [generatedPlan, setGeneratedPlan] = useState<WorkoutPlan | null>(null);

  useEffect(() => {
    const loadExercises = async () => {
      setIsLoading(true);
      try {
        const loadedExercises = await getExercises();
        setExercises(loadedExercises);
      } catch (err) {
        console.error('Failed to load exercises:', err);
        setError('Failed to load exercises');
      } finally {
        setIsLoading(false);
      }
    };
    loadExercises();
  }, []);

  const handleMuscleGroupChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(event.target.selectedOptions);
    setTargetMuscleGroups(selectedOptions.map(option => option.value as MuscleGroup));
  };

  const handleGeneratePlan = async () => {
    if (!userProfile) {
      setError('Please complete your user profile first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { plan, debug } = await generateWorkoutPlan(exercises, userProfile, targetMuscleGroups);
      setDebugInfo(debug);
      setGeneratedPlan(plan);
      onGeneratePlan(plan);
    } catch (err) {
      console.error('Error generating workout plan:', err);
      setError('Failed to generate workout plan');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Program Generator</h2>
        
        {userProfile ? (
          <>
            <MuscleGroupSelector
              selectedMuscles={targetMuscleGroups}
              onChange={handleMuscleGroupChange}
            />

            <div className="flex justify-center mt-6">
              <button 
                onClick={handleGeneratePlan} 
                disabled={isLoading}
                className={styles.generateButton}
              >
                {isLoading ? 'Generating...' : 'Generate Workout Plan'}
              </button>
            </div>

            {generatedPlan && <WorkoutDisplay plan={generatedPlan} />}

            {debugInfo && (
              <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <h4 className="font-bold mb-2">Debug Information:</h4>
                <pre className="whitespace-pre-wrap text-sm overflow-x-auto">
                  {JSON.stringify(debugInfo, null, 2)}
                </pre>
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-gray-600 dark:text-gray-400">
            Please complete your user profile to generate a workout plan.
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgramGenerator;
