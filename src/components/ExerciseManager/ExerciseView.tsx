import React from 'react';
import { Exercise } from '../../types';
import styles from './ExerciseView.module.css';

interface ExerciseViewProps {
  exercise: Exercise;
  onEdit: () => void;
  onClose: () => void;
}

const ExerciseView: React.FC<ExerciseViewProps> = ({ exercise, onEdit, onClose }) => {
  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <h2>{exercise.name}</h2>
        <p><strong>Description:</strong> {exercise.description}</p>
        <p><strong>Discipline:</strong> {exercise.discipline}</p>
        <p><strong>Primary Type:</strong> {exercise.primaryType}</p>
        <p><strong>Primary Muscle Group:</strong> {exercise.primaryMuscleGroup}</p>
        <p><strong>Secondary Muscle Groups:</strong> {exercise.secondaryMuscleGroups.join(', ')}</p>
        <p><strong>Required Equipment:</strong> {exercise.requiredEquipment.join(', ')}</p>
        <p><strong>Difficulty:</strong> {exercise.difficulty}</p>
        <p><strong>Instructions:</strong></p>
        <ol>
          {exercise.instructions.map((instruction, index) => (
            <li key={index}>{instruction}</li>
          ))}
        </ol>
        <p><strong>Duration:</strong> {exercise.durationInMinutes} minutes</p>
        <p><strong>Calories Burned Per Minute:</strong> {exercise.caloriesBurnedPerMinute}</p>
        {exercise.wikiLink && (
          <p><strong>Wiki Link:</strong> <a href={exercise.wikiLink} target="_blank" rel="noopener noreferrer">{exercise.wikiLink}</a></p>
        )}
        {exercise.videoUrl && (
          <p><strong>Video URL:</strong> <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer">{exercise.videoUrl}</a></p>
        )}
        {exercise.imageUrl && (
          <p><strong>Image URL:</strong> <a href={exercise.imageUrl} target="_blank" rel="noopener noreferrer">{exercise.imageUrl}</a></p>
        )}
        <div className={styles.buttonGroup}>
          <button onClick={onEdit} className={styles.editButton}>Edit</button>
          <button onClick={onClose} className={styles.closeButton}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default ExerciseView;
