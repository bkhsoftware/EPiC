import React, { useState, useEffect } from 'react';
import { Exercise } from '../../types/Exercise';

interface ExerciseFormProps {
  exercise?: Exercise;
  onSubmit: (exercise: Omit<Exercise, 'id'>) => void;
  onCancel: () => void;
}

const ExerciseForm: React.FC<ExerciseFormProps> = ({ exercise, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Omit<Exercise, 'id'>>({
    name: '',
    description: '',
    muscleGroups: [],
    equipment: [],
    difficulty: 'beginner',
    type: 'strength',
    instructions: [],
    durationInMinutes: 0,
    caloriesBurnedPerMinute: 0,
  });

  useEffect(() => {
    if (exercise) {
      setFormData(exercise);
    }
  }, [exercise]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleArrayChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'muscleGroups' | 'equipment' | 'instructions') => {
    const values = e.target.value.split(',').map(item => item.trim());
    setFormData({ ...formData, [field]: values });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name">Name:</label>
        <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
      </div>
      <div>
        <label htmlFor="description">Description:</label>
        <textarea id="description" name="description" value={formData.description} onChange={handleChange} required />
      </div>
      <div>
        <label htmlFor="muscleGroups">Muscle Groups (comma-separated):</label>
        <input type="text" id="muscleGroups" name="muscleGroups" value={formData.muscleGroups.join(', ')} onChange={(e) => handleArrayChange(e, 'muscleGroups')} />
      </div>
      <div>
        <label htmlFor="equipment">Equipment (comma-separated):</label>
        <input type="text" id="equipment" name="equipment" value={formData.equipment.join(', ')} onChange={(e) => handleArrayChange(e, 'equipment')} />
      </div>
      <div>
        <label htmlFor="difficulty">Difficulty:</label>
        <select id="difficulty" name="difficulty" value={formData.difficulty} onChange={handleChange}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>
      <div>
        <label htmlFor="type">Type:</label>
        <select id="type" name="type" value={formData.type} onChange={handleChange}>
          <option value="strength">Strength</option>
          <option value="cardio">Cardio</option>
          <option value="flexibility">Flexibility</option>
          <option value="balance">Balance</option>
        </select>
      </div>
      <div>
        <label htmlFor="instructions">Instructions (comma-separated):</label>
        <input type="text" id="instructions" name="instructions" value={formData.instructions.join(', ')} onChange={(e) => handleArrayChange(e, 'instructions')} />
      </div>
      <div>
        <label htmlFor="durationInMinutes">Duration (minutes):</label>
        <input type="number" id="durationInMinutes" name="durationInMinutes" value={formData.durationInMinutes} onChange={handleChange} required />
      </div>
      <div>
        <label htmlFor="caloriesBurnedPerMinute">Calories Burned Per Minute:</label>
        <input type="number" id="caloriesBurnedPerMinute" name="caloriesBurnedPerMinute" value={formData.caloriesBurnedPerMinute} onChange={handleChange} required />
      </div>
      <button type="submit">{exercise ? 'Update' : 'Add'} Exercise</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
};

export default ExerciseForm;
