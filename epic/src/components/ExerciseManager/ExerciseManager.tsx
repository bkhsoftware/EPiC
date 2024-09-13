import React, { useState, useEffect } from 'react';
import { Exercise } from '../../types/Exercise';
import { getExercises, addExercise, updateExercise, deleteExercise } from '../../services/exerciseService';

const ExerciseManager: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isAddingExercise, setIsAddingExercise] = useState(false);

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    const loadedExercises = await getExercises();
    setExercises(loadedExercises);
  };

  const handleAddExercise = async (exercise: Omit<Exercise, 'id'>) => {
    const newExercise = await addExercise(exercise);
    setExercises([...exercises, newExercise]);
    setIsAddingExercise(false);
  };

  const handleUpdateExercise = async (exercise: Exercise) => {
    const updatedExercise = await updateExercise(exercise);
    setExercises(exercises.map(e => e.id === updatedExercise.id ? updatedExercise : e));
    setSelectedExercise(null);
  };

  const handleDeleteExercise = async (id: string) => {
    await deleteExercise(id);
    setExercises(exercises.filter(e => e.id !== id));
  };

  return (
    <div>
      <h2>Exercise Manager</h2>
      <button onClick={() => setIsAddingExercise(true)}>Add New Exercise</button>
      {isAddingExercise && (
        <ExerciseForm onSubmit={handleAddExercise} onCancel={() => setIsAddingExercise(false)} />
      )}
      {selectedExercise && (
        <ExerciseForm 
          exercise={selectedExercise} 
          onSubmit={handleUpdateExercise} 
          onCancel={() => setSelectedExercise(null)} 
        />
      )}
      <ul>
        {exercises.map(exercise => (
          <li key={exercise.id}>
            {exercise.name} - {exercise.type}
            <button onClick={() => setSelectedExercise(exercise)}>Edit</button>
            <button onClick={() => handleDeleteExercise(exercise.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ExerciseManager;
