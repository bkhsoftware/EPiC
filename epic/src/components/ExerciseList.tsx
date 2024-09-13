import React from 'react';

interface Exercise {
  id: number;
  name: string;
  category: string;
  difficulty: string;
  type: string;
  equipment: string;
}

const ExerciseList: React.FC = () => {
  // This is just mock data for now
  const exercises: Exercise[] = [
    { id: 1, name: 'Push-ups', category: 'Strength', difficulty: 'Beginner', type: 'Bodyweight', equipment: 'None' },
    { id: 2, name: 'Squats', category: 'Strength', difficulty: 'Beginner', type: 'Bodyweight', equipment: 'None' },
  ];

  return (
    <div className="exercise-list">
      <h2>Exercises</h2>
      <ul>
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <h3>{exercise.name}</h3>
            <p>Category: {exercise.category}</p>
            <p>Difficulty: {exercise.difficulty}</p>
            <p>Type: {exercise.type}</p>
            <p>Equipment: {exercise.equipment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ExerciseList;
