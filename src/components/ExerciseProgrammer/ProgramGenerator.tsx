import React, { useState } from 'react';
import { 
  Exercise, 
  UserProfile, 
  MuscleGroup, 
  WorkoutPlan, 
  WorkoutGenerationParams,
  ProgramGenerationControls 
} from '../../types';
import ProgramControls from './ProgramControls';
import { generateWorkoutPlan } from './workoutPlanGenerator';

interface ProgramGeneratorProps {
  exercises: Exercise[];
  userProfile: UserProfile;
  targetMuscleGroups: MuscleGroup[];
  onGeneratePlan: (plan: WorkoutPlan) => void;
}

const ProgramGenerator: React.FC<ProgramGeneratorProps> = ({
  exercises,
  userProfile,
  targetMuscleGroups,
  onGeneratePlan
}) => {
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [controls, setControls] = useState<ProgramGenerationControls>({
    exercisesPerSession: 6,
    varietyPreference: 0.5,
    intensityPreference: 0.7,
    strengthFocus: 0.6,
    sessionDuration: 60,
    restPeriods: 90,
    setsPreference: { min: 3, max: 5 },
    repsPreference: { min: 8, max: 12 }
  });

  const generateProgram = async () => {
    try {
      const params: WorkoutGenerationParams = {
        userProfile,
        selectedMuscleGroups: targetMuscleGroups,
        availableExercises: exercises,
        ...controls
      };

      const result = await generateWorkoutPlan(params);
      setDebugInfo(result.debug);
      onGeneratePlan(result.plan);
    } catch (error) {
      console.error('Error generating workout plan:', error);
    }
  };

  return (
    <div>
      <ProgramControls 
        defaultValues={controls}
        onControlsChange={setControls}
      />
      <button 
        onClick={generateProgram}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Generate Workout Plan
      </button>
      {debugInfo && (
        <pre className="mt-4 p-4 bg-gray-100 rounded overflow-auto">
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default ProgramGenerator;
