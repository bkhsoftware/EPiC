import React, { useState, useEffect } from 'react';
import { Exercise } from '../../types/Exercise';
import styles from './ExerciseForm.module.css';

interface ExerciseFormProps {
  exercise?: Exercise;
  onSubmit: (exercise: Omit<Exercise, 'id'>) => void;
  onCancel: () => void;
}

const ExerciseForm: React.FC<ExerciseFormProps> = ({ exercise, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Omit<Exercise, 'id'>>({
    name: exercise?.name || '',
    description: exercise?.description || '',
    muscleGroups: exercise?.muscleGroups || [],
    equipment: exercise?.equipment || [],
    difficulty: exercise?.difficulty || 'beginner',
    type: exercise?.type || 'strength',
    category: exercise?.category || 'other',
    instructions: exercise?.instructions || [],
    durationInMinutes: exercise?.durationInMinutes || 0,
    caloriesBurnedPerMinute: exercise?.caloriesBurnedPerMinute || 0,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof Omit<Exercise, 'id'>, string>>>({});

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);


  useEffect(() => {
    if (exercise) {
      setFormData(exercise);
    }
  }, [exercise]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const handleArrayChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'muscleGroups' | 'equipment' | 'instructions') => {
    const values = e.target.value.split(',').map(item => item.trim());
    setFormData({ ...formData, [field]: values });
    setErrors({ ...errors, [field]: '' });
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof Omit<Exercise, 'id'>, string>> = {};

    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (formData.muscleGroups.length === 0) newErrors.muscleGroups = 'At least one muscle group is required';
    if (formData.instructions.length === 0) newErrors.instructions = 'At least one instruction is required';
    if (formData.durationInMinutes <= 0) newErrors.durationInMinutes = 'Duration must be greater than 0';
    if (formData.caloriesBurnedPerMinute < 0) newErrors.caloriesBurnedPerMinute = 'Calories burned must be 0 or greater';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setSubmitting(true);
      setSubmitError(null);
      try {
        await onSubmit(formData);
      } catch (error) {
        setSubmitError('Failed to submit exercise. Please try again.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGroup}>
        <label htmlFor="name">Name:</label>
        <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
        {errors.name && <span className={styles.error}>{errors.name}</span>}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="description">Description:</label>
        <textarea id="description" name="description" value={formData.description} onChange={handleChange} required />
        {errors.description && <span className={styles.error}>{errors.description}</span>}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="muscleGroups">Muscle Groups (comma-separated):</label>
        <input 
          type="text" 
          id="muscleGroups" 
          name="muscleGroups" 
          value={formData.muscleGroups.join(', ')} 
          onChange={(e) => handleArrayChange(e, 'muscleGroups')} 
        />
        {errors.muscleGroups && <span className={styles.error}>{errors.muscleGroups}</span>}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="equipment">Equipment (comma-separated):</label>
        <input 
          type="text" 
          id="equipment" 
          name="equipment" 
          value={formData.equipment.join(', ')} 
          onChange={(e) => handleArrayChange(e, 'equipment')} 
        />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="difficulty">Difficulty:</label>
        <select id="difficulty" name="difficulty" value={formData.difficulty} onChange={handleChange}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="type">Type:</label>
        <select id="type" name="type" value={formData.type} onChange={handleChange}>
          <option value="strength">Strength</option>
          <option value="cardio">Cardio</option>
          <option value="flexibility">Flexibility</option>
          <option value="balance">Balance</option>
        </select>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="category">Category:</label>
        <select id="category" name="category" value={formData.category} onChange={handleChange}>
          <option value="calisthenics">Calisthenics</option>
          <option value="gym">Gym</option>
          <option value="yoga">Yoga</option>
          <option value="pilates">Pilates</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="instructions">Instructions (comma-separated):</label>
        <input 
          type="text" 
          id="instructions" 
          name="instructions" 
          value={formData.instructions.join(', ')} 
          onChange={(e) => handleArrayChange(e, 'instructions')} 
        />
        {errors.instructions && <span className={styles.error}>{errors.instructions}</span>}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="durationInMinutes">Duration (minutes):</label>
        <input 
          type="number" 
          id="durationInMinutes" 
          name="durationInMinutes" 
          value={formData.durationInMinutes} 
          onChange={handleChange} 
          required 
        />
        {errors.durationInMinutes && <span className={styles.error}>{errors.durationInMinutes}</span>}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="caloriesBurnedPerMinute">Calories Burned Per Minute:</label>
        <input 
          type="number" 
          id="caloriesBurnedPerMinute" 
          name="caloriesBurnedPerMinute" 
          value={formData.caloriesBurnedPerMinute} 
          onChange={handleChange} 
          required 
        />
        {errors.caloriesBurnedPerMinute && <span className={styles.error}>{errors.caloriesBurnedPerMinute}</span>}
      </div>

      <div className={styles.formActions}>
        <button type="submit" className={styles.submitButton} disabled={submitting}>
          {submitting ? 'Submitting...' : (exercise ? 'Update' : 'Add') + ' Exercise'}
        </button>
        <button type="button" onClick={onCancel} className={styles.cancelButton} disabled={submitting}>
          Cancel
        </button>
      </div>
      {submitError && <div className={styles.error}>{submitError}</div>}
    </form>
  );
};

export default ExerciseForm;
