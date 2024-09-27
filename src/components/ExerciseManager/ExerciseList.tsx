import React from 'react';
import { Exercise } from '../../types';
import styles from './ExerciseList.module.css';

interface ExerciseListProps {
  exercises: Exercise[];
  onEdit: (exercise: Exercise) => void;
  onDelete: (id: string) => void;
  className?: string;
  itemClassName?: string;
  editButtonClassName?: string;
  deleteButtonClassName?: string;
}

const ExerciseList: React.FC<ExerciseListProps> = ({ 
  exercises, 
  onEdit, 
  onDelete, 
  className,
  itemClassName,
  editButtonClassName,
  deleteButtonClassName
}) => {
  return (
    <ul className={className}>
      {exercises.map(exercise => (
        <li key={exercise.id} className={itemClassName}>
          {exercise.name} - {exercise.type}
          <div>
            <button className={editButtonClassName} onClick={() => onEdit(exercise)}>Edit</button>
            <button className={deleteButtonClassName} onClick={() => onDelete(exercise.id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default ExerciseList;
