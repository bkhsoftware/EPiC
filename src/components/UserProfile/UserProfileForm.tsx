import React, { useState } from 'react';
import { UserProfile, NewUserProfile } from '../../types/User';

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
        : prev.availableEquipment.filter(item => item !== value)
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
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name">Name:</label>
        <input type="text" id="name" name="name" value={profile.name} onChange={handleChange} required />
        {errors.name && <span className="error">{errors.name}</span>}
      </div>
      <div>
        <label htmlFor="age">Age:</label>
        <input type="number" id="age" name="age" value={profile.age} onChange={handleChange} required min="1" max="120" />
        {errors.age && <span className="error">{errors.age}</span>}
      </div>
      <div>
        <label htmlFor="gender">Gender:</label>
        <select id="gender" name="gender" value={profile.gender} onChange={handleChange}>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="height">Height (cm):</label>
        <input type="number" id="height" name="height" value={profile.height} onChange={handleChange} required min="1" max="300" />
        {errors.height && <span className="error">{errors.height}</span>}
      </div>
      <div>
        <label htmlFor="weight">Weight (kg):</label>
        <input type="number" id="weight" name="weight" value={profile.weight} onChange={handleChange} required min="1" max="500" />
        {errors.weight && <span className="error">{errors.weight}</span>}
      </div>
      <div>
        <label htmlFor="fitnessLevel">Fitness Level:</label>
        <select id="fitnessLevel" name="fitnessLevel" value={profile.fitnessLevel} onChange={handleChange}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>
      <div>
        <label htmlFor="goals">Goals:</label>
        <select id="goals" name="goals" multiple value={profile.goals} onChange={handleMultiSelect} required>
          <option value="weight loss">Weight Loss</option>
          <option value="muscle gain">Muscle Gain</option>
          <option value="endurance">Endurance</option>
          <option value="flexibility">Flexibility</option>
        </select>
        {errors.goals && <span className="error">{errors.goals}</span>}
      </div>
      <div>
        <label htmlFor="preferredExerciseTypes">Preferred Exercise Types:</label>
        <select id="preferredExerciseTypes" name="preferredExerciseTypes" multiple value={profile.preferredExerciseTypes} onChange={handleMultiSelect} required>
          <option value="cardio">Cardio</option>
          <option value="strength">Strength</option>
          <option value="flexibility">Flexibility</option>
          <option value="balance">Balance</option>
        </select>
        {errors.preferredExerciseTypes && <span className="error">{errors.preferredExerciseTypes}</span>}
      </div>
      <div>
        <label htmlFor="limitations">Limitations (comma-separated):</label>
        <input 
          type="text" 
          id="limitations" 
          name="limitations" 
          value={profile.limitations.join(', ')} 
          onChange={handleArrayInput}
          placeholder="e.g., knee pain, back injury"
        />
      </div>
      <div>
        <label htmlFor="workoutDaysPerWeek">Workout Days Per Week:</label>
        <select
          id="workoutDaysPerWeek"
          name="workoutDaysPerWeek"
          value={profile.workoutDaysPerWeek}
          onChange={handleChange}
          required
        >
          {[2, 3, 4, 5, 6, 7].map(days => (
            <option key={days} value={days}>{days} days</option>
          ))}
        </select>
      </div>
      
      <div>
        <label>Available Equipment:</label>
        {['Dumbbells', 'Barbell', 'Resistance Bands', 'Treadmill', 'Exercise Bike', 'Yoga Mat', 'Pull-up Bar'].map(equipment => (
          <div key={equipment}>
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
      <button type="submit">Save Profile</button>
    </form>
  );
};

export default UserProfileForm;
