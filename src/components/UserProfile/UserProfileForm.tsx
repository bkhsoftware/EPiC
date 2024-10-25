import React, { useState } from 'react';
import { UserProfile, NewUserProfile, Gender, Difficulty, Goal, ExerciseType, Equipment } from '../../types';
import styles from './UserProfileForm.module.css';

interface UserProfileFormProps {
  onSubmit: (profile: NewUserProfile) => void;
  initialProfile?: UserProfile;
  isSaving?: boolean;
}

const UserProfileForm: React.FC<UserProfileFormProps> = ({ 
  onSubmit, 
  initialProfile,
  isSaving = false
}) => {
  const [profile, setProfile] = useState<NewUserProfile>(initialProfile || {
    name: '',
    age: 0,
    gender: Gender.Other,
    height: 0,
    weight: 0,
    difficulty: Difficulty.Beginner,
    goals: [],
    preferredExerciseTypes: [],
    limitations: [],
    workoutDaysPerWeek: 3,
    availableEquipment: [],
  });

  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleMultiSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, options } = e.target;
    const selectedValues = Array.from(options)
      .filter(option => option.selected)
      .map(option => option.value);
    setProfile(prev => ({ ...prev, [name]: selectedValues }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleArrayInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value.split(',').map(item => item.trim()) }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleEquipmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setProfile(prev => ({
      ...prev,
      availableEquipment: checked
        ? [...prev.availableEquipment, value as Equipment]
        : prev.availableEquipment.filter((item) => item !== value)
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof UserProfile, string>> = {};

    if (!profile.name.trim()) newErrors.name = 'Name is required';
    if (profile.age <= 0 || profile.age > 120) newErrors.age = 'Age must be between 1 and 120';
    if (profile.height <= 0 || profile.height > 300) newErrors.height = 'Height must be between 1 and 300 cm';
    if (profile.weight <= 0 || profile.weight > 500) newErrors.weight = 'Weight must be between 1 and 500 kg';
    if (profile.goals.length === 0) newErrors.goals = 'Select at least one goal';
    if (profile.preferredExerciseTypes.length === 0) newErrors.preferredExerciseTypes = 'Select at least one exercise type';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submission attempted');
    if (validateForm()) {
      console.log('Form validation passed, submitting profile:', profile);
      try {
        await onSubmit(profile);
        console.log('Profile saved successfully');
      } catch (error) {
        console.error('Error saving profile:', error);
      }
    } else {
      console.log('Form validation failed', errors);
    }
  };

  const renderSelect = (name: keyof NewUserProfile, options: string[], multiple = false) => (
    <div className={styles.formGroup}>
      <label htmlFor={name} className={styles.label}>
        {name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1')}:
      </label>
      <select
        id={name}
        name={name}
        value={profile[name] as string | string[]}
        onChange={multiple ? handleMultiSelect : handleChange}
        required
        multiple={multiple}
        className={styles.select}
      >
        {options.map(option => (
          <option key={option} value={option}>
            {option.replace(/([A-Z])/g, ' $1').trim()}
          </option>
        ))}
      </select>
      {errors[name] && <span className={styles.error}>{errors[name]}</span>}
    </div>
  );

  return (
    <div className={styles.container} style={{maxWidth: '900px', margin: '0 auto'}}>
      <form onSubmit={handleSubmit} className={styles.form} style={{display: 'flex', gap: '20px'}}>
        <div className={styles.column} style={{flex: 1}}>
          <div className={styles.formGroup}>
            <label htmlFor="name" className={styles.label}>Name:</label>
            <input type="text" id="name" name="name" value={profile.name} onChange={handleChange} required className={styles.input} />
            {errors.name && <span className={styles.error}>{errors.name}</span>}
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="age" className={styles.label}>Age:</label>
            <input type="number" id="age" name="age" value={profile.age} onChange={handleChange} required min="1" max="120" className={styles.input} />
            {errors.age && <span className={styles.error}>{errors.age}</span>}
          </div>
          {renderSelect('gender', Object.values(Gender))}
          <div className={styles.formGroup}>
            <label htmlFor="height" className={styles.label}>Height (cm):</label>
            <input type="number" id="height" name="height" value={profile.height} onChange={handleChange} required min="1" max="300" className={styles.input} />
            {errors.height && <span className={styles.error}>{errors.height}</span>}
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="weight" className={styles.label}>Weight (kg):</label>
            <input type="number" id="weight" name="weight" value={profile.weight} onChange={handleChange} required min="1" max="500" className={styles.input} />
            {errors.weight && <span className={styles.error}>{errors.weight}</span>}
          </div>
          {renderSelect('difficulty', Object.values(Difficulty))}
          {renderSelect('goals', Object.values(Goal), true)}
          {renderSelect('preferredExerciseTypes', Object.values(ExerciseType), true)}
          <div className={styles.formGroup}>
            <label htmlFor="limitations" className={styles.label}>Limitations (comma-separated):</label>
            <input 
              type="text" 
              id="limitations" 
              name="limitations" 
              value={profile.limitations.join(', ')} 
              onChange={handleArrayInput}
              placeholder="e.g., knee pain, back injury"
              className={styles.input}
            />
          </div>
          {renderSelect('workoutDaysPerWeek', ['2', '3', '4', '5', '6', '7'])}
        </div>
        
        <div className={styles.column} style={{flex: 1}}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Available Equipment:</label>
            <div className={styles.checkboxGroup}>
              {Object.values(Equipment).map(equipment => (
                <div key={equipment} className={styles.checkbox}>
                  <input
                    type="checkbox"
                    id={`equipment-${equipment}`}
                    name="availableEquipment"
                    value={equipment}
                    checked={profile.availableEquipment.includes(equipment)}
                    onChange={handleEquipmentChange}
                  />
                  <label htmlFor={`equipment-${equipment}`}>
                    {equipment.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.buttonContainer}>
            <button 
              type="submit"
              className={`${styles.button} ${isSaving ? styles.loading : ''}`}
              disabled={isSaving}
            >
              <span className={isSaving ? 'opacity-0' : ''}>
                {isSaving ? 'Saving...' : 'Save Profile'}
              </span>
              {isSaving && (
                <div className={styles.spinner}></div>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default UserProfileForm;
