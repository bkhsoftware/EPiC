import React, { useState } from 'react';
import { UserProfile, NewUserProfile } from '../../types';
import styles from './UserProfileForm.module.css';

interface UserProfileFormProps {
  onSubmit: (profile: NewUserProfile) => void;
  initialProfile?: UserProfile;
}

const UserProfileForm: React.FC<UserProfileFormProps> = ({ onSubmit, initialProfile }) => {
  const [profile, setProfile] = useState<NewUserProfile>(initialProfile || {
    name: '',
    age: 0,
    gender: 'other',
    height: 0,
    weight: 0,
    fitnessLevel: 'beginner',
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
        ? [...prev.availableEquipment, value]
        : prev.availableEquipment.filter((item: string) => item !== value)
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(profile);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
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
      <div className={styles.formGroup}>
        <label htmlFor="gender" className={styles.label}>Gender:</label>
        <select id="gender" name="gender" value={profile.gender} onChange={handleChange} className={styles.select}>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>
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
      <div className={styles.formGroup}>
        <label htmlFor="fitnessLevel" className={styles.label}>Fitness Level:</label>
        <select id="fitnessLevel" name="fitnessLevel" value={profile.fitnessLevel} onChange={handleChange} className={styles.select}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="goals" className={styles.label}>Goals:</label>
        <select id="goals" name="goals" multiple value={profile.goals} onChange={handleMultiSelect} required className={styles.select}>
          <option value="weight loss">Weight Loss</option>
          <option value="muscle gain">Muscle Gain</option>
          <option value="endurance">Endurance</option>
          <option value="flexibility">Flexibility</option>
        </select>
        {errors.goals && <span className={styles.error}>{errors.goals}</span>}
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="preferredExerciseTypes" className={styles.label}>Preferred Exercise Types:</label>
        <select id="preferredExerciseTypes" name="preferredExerciseTypes" multiple value={profile.preferredExerciseTypes} onChange={handleMultiSelect} required className={styles.select}>
          <option value="cardio">Cardio</option>
          <option value="strength">Strength</option>
          <option value="flexibility">Flexibility</option>
          <option value="balance">Balance</option>
        </select>
        {errors.preferredExerciseTypes && <span className={styles.error}>{errors.preferredExerciseTypes}</span>}
      </div>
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
      <div className={styles.formGroup}>
        <label htmlFor="workoutDaysPerWeek" className={styles.label}>Workout Days Per Week:</label>
        <select
          id="workoutDaysPerWeek"
          name="workoutDaysPerWeek"
          value={profile.workoutDaysPerWeek}
          onChange={handleChange}
          required
          className={styles.select}
        >
          {[2, 3, 4, 5, 6, 7].map(days => (
            <option key={days} value={days}>{days} days</option>
          ))}
        </select>
      </div>
      
      <div className={styles.formGroup}>
        <label className={styles.label}>Available Equipment:</label>
        {['Dumbbells', 'Barbell', 'Resistance Bands', 'Treadmill', 'Exercise Bike', 'Yoga Mat', 'Pull-up Bar'].map(equipment => (
          <div key={equipment} className={styles.checkbox}>
            <input
              type="checkbox"
              id={`equipment-${equipment}`}
              name="availableEquipment"
              value={equipment}
              checked={profile.availableEquipment.includes(equipment)}
              onChange={handleEquipmentChange}
            />
            <label htmlFor={`equipment-${equipment}`}>{equipment}</label>
          </div>
        ))}
      </div>
      <button type="submit" className={styles.button}>Save Profile</button>
    </form>
  );
};

export default UserProfileForm;
