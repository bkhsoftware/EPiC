import React, { useState } from 'react';
import { WorkoutPlan, Exercise } from '../../types';
import Modal from '../common/Modal';
import ExerciseView from '../ExerciseManager/ExerciseView';
import styles from './WorkoutDisplay.module.css';

interface WorkoutDisplayProps {
  plan: WorkoutPlan;
}

export default function WorkoutDisplay({ plan }: WorkoutDisplayProps) {
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const handleExerciseClick = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setIsViewModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsViewModalOpen(false);
    setSelectedExercise(null);
  };

  return (
    <div className={styles.workoutDisplay}>
      <h3 className={styles.title}>{plan.name}</h3>
      <div className={styles.grid}>
        {plan.days.map((day, index) => (
          <div key={index} className={styles.dayCard}>
            <h4 className={styles.dayTitle}>{day.dayOfWeek}</h4>
            <ul className={styles.exerciseList}>
              {day.exercises.map((exercise, exIndex) => (
                <li
                  key={exIndex}
                  className={styles.exerciseItem}
                  onClick={() => handleExerciseClick(exercise)}
                >
                  <div className={styles.exerciseName}>{exercise.name}</div>
                  <div className={styles.exerciseDetails}>
                    <div>Primary: {exercise.primaryMuscleGroup}</div>
                    <div>Duration: {exercise.durationInMinutes} min</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className={styles.targetMuscles}>
              Target muscles: {day.targetMuscleGroups.join(', ')}
            </div>
          </div>
        ))}
      </div>
      <div className={styles.intensity}>
        Intensity Level: {Math.round(plan.intensity * 100)}%
      </div>

      <Modal isOpen={isViewModalOpen} onClose={handleCloseModal}>
        {selectedExercise && (
          <ExerciseView
            exercise={selectedExercise}
            onEdit={() => {}} // Editing disabled in workout view
            onClose={handleCloseModal}
          />
        )}
      </Modal>
    </div>
  );
}
