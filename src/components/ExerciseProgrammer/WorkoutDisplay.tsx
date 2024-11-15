import React, { useState } from 'react';
import { Exercise, ExerciseType, WorkoutPlan } from '../../types';
import Modal from '../common/Modal';
import ExerciseView from '../ExerciseManager/ExerciseView';
import { calculateExerciseDuration } from '../../utils/workoutUtils';
import { useUser } from '../../context/UserContext';
import styles from './WorkoutDisplay.module.css';

export default function WorkoutDisplay({ plan }: { plan: WorkoutPlan }) {
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const { userProfile } = useUser();

  const handleExerciseClick = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setIsViewModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsViewModalOpen(false);
    setSelectedExercise(null);
  };

  const formatExerciseDisplay = (exercise: Exercise) => {
    if (!userProfile) return null;

    const { parameters } = calculateExerciseDuration(exercise, userProfile);
    const isStrengthBased = [
      ExerciseType.Strength,
      ExerciseType.Power
    ].includes(exercise.primaryType);

    return (
      <div className={styles.exerciseItem}>
        <div className="flex justify-between items-start mb-2">
          <div className={styles.exerciseName}>
            {exercise.name}
          </div>
          <span className={`${styles.exerciseType} px-2 py-1 text-sm rounded`}>
            {exercise.primaryType}
          </span>
        </div>
        
        <div className={styles.exerciseDetails}>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="mb-1">
                Target: {exercise.primaryMuscleGroup}
              </p>
              {isStrengthBased && parameters.sets && parameters.repsPerSet ? (
                <div>
                  <p className="font-medium">
                    {parameters.sets} sets × {parameters.repsPerSet} reps
                  </p>
                  <p className="text-sm opacity-75">
                    Rest: {parameters.restBetweenSets}s
                  </p>
                </div>
              ) : (
                <p>
                  Duration: {parameters.duration} minutes
                </p>
              )}
            </div>
            
            <div>
              <p>
                Intensity: {Math.round(parameters.intensity * 100)}%
              </p>
              <p className="text-sm opacity-75">
                ~{exercise.caloriesBurnedPerMinute * (parameters.duration || 0)} kcal
              </p>
            </div>
          </div>

          {exercise.requiredEquipment.length > 0 && (
            <div className={styles.equipment}>
              {exercise.requiredEquipment.map((eq, idx) => (
                <span key={idx} className={styles.equipmentTag}>
                  {eq}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.workoutDisplay}>
      <h3 className={styles.title}>{plan.name}</h3>
      
      <div className={styles.grid}>
        {plan.days.map((day, dayIndex) => (
          <div key={dayIndex} className={styles.dayCard}>
            <h4 className={styles.dayTitle}>{day.dayOfWeek}</h4>
            
            <div className={styles.exerciseList}>
              {day.exercises.map((exercise, exIndex) => (
                <div 
                  key={exIndex} 
                  onClick={() => handleExerciseClick(exercise)}
                  className={styles.exerciseWrapper}
                >
                  {formatExerciseDisplay(exercise)}
                </div>
              ))}
            </div>

            <div className={styles.targetMuscles}>
              <h5 className={styles.targetTitle}>Target Muscle Groups:</h5>
              <div className={styles.muscleTagContainer}>
                {day.targetMuscleGroups.map((muscle, idx) => (
                  <span key={idx} className={styles.muscleTag}>
                    {muscle}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.intensity}>
        Overall Intensity: {Math.round(plan.intensity * 100)}%
      </div>

      <Modal isOpen={isViewModalOpen} onClose={handleCloseModal}>
        {selectedExercise && (
          <ExerciseView
            exercise={selectedExercise}
            onEdit={() => {}}
            onClose={handleCloseModal}
          />
        )}
      </Modal>
    </div>
  );
}
