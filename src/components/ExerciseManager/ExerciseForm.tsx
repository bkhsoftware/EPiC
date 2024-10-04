import React, { useState, useEffect } from 'react';
import { Exercise, NewExercise, Discipline, ExerciseType, MuscleGroup, Equipment, Difficulty } from '../../types';
import ImagePreview from './ImagePreview';
import VideoPreview from './VideoPreview';
import TagInput from './TagInput';
import styles from './ExerciseForm.module.css';

interface ExerciseFormProps {
  exercise?: Exercise;
  onSubmit: (exercise: NewExercise) => void;
  onCancel: () => void;
  showPreviews: boolean;
}

const ExerciseForm: React.FC<ExerciseFormProps> = ({ exercise, onSubmit, onCancel, showPreviews }) => {
  const [formData, setFormData] = useState<NewExercise>({
    name: '',
    description: '',
    discipline: Discipline.Powerlifting,
    primaryType: ExerciseType.Strength,
    secondaryTypes: [],
    primaryMuscleGroup: MuscleGroup.Chest,
    secondaryMuscleGroups: [],
    requiredEquipment: [],
    difficulty: Difficulty.Beginner,
    instructions: [],
    durationInMinutes: 0,
    caloriesBurnedPerMinute: 0,
    wikiLink: '',
    videoUrl: '',
    imageUrl: '',
    benefits: [],
    variations: [],
    tags: [],
    createdBy: '',
    lastModified: new Date(),
  });

  const [errors, setErrors] = useState<Partial<Record<keyof NewExercise, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const stringToEnum = <T extends Record<string, string>>(enumObj: T, value: string): T[keyof T] => {
    const key = Object.keys(enumObj).find(k => enumObj[k].toLowerCase() === value.toLowerCase());
    return key ? enumObj[key] as T[keyof T] : Object.values(enumObj)[0] as T[keyof T];
  };

  useEffect(() => {
    if (exercise) {
      setFormData({
        ...exercise,
        discipline: stringToEnum(Discipline, exercise.discipline),
        primaryType: stringToEnum(ExerciseType, exercise.primaryType),
        primaryMuscleGroup: stringToEnum(MuscleGroup, exercise.primaryMuscleGroup),
        secondaryMuscleGroups: exercise.secondaryMuscleGroups.map(mg => stringToEnum(MuscleGroup, mg)),
        requiredEquipment: exercise.requiredEquipment.map(eq => stringToEnum(Equipment, eq)),
        difficulty: stringToEnum(Difficulty, exercise.difficulty),
      });
    }
  }, [exercise]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '' });
    setHasUnsavedChanges(true);
  };

  const handleArrayChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof NewExercise) => {
    const values = e.target.value.split(',').map(item => item.trim());
    setFormData({ ...formData, [field]: values });
    setErrors({ ...errors, [field]: '' });
  };

  const handleMultiSelect = (e: React.ChangeEvent<HTMLSelectElement>, field: keyof NewExercise) => {
    const values = Array.from(e.target.selectedOptions, option => option.value);
    setFormData({ ...formData, [field]: values });
    setErrors({ ...errors, [field]: '' });
    setHasUnsavedChanges(true);
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof NewExercise, string>> = {};

    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.primaryMuscleGroup) newErrors.primaryMuscleGroup = 'Primary muscle group is required';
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
        setHasUnsavedChanges(false);
      } catch (error) {
        setSubmitError('Failed to submit exercise. Please try again.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const ClickableCopyableLink: React.FC<{ url: string }> = ({ url }) => {
    const copyToClipboard = () => {
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    };

    return (
      <div className={styles.linkContainer}>
        <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
        <button onClick={copyToClipboard} className={styles.copyButton}>Copy</button>
      </div>
    );
  };

  const formatLabel = (str: string) => {
    return str
      .replace(/([A-Z])/g, ' $1') // Insert a space before all capital letters
      .replace(/^./, (str) => str.toUpperCase()) // Capitalize the first letter
      .trim(); // Remove any leading or trailing spaces
  };

  const renderSelect = (name: keyof NewExercise, options: string[], multiple: boolean = false) => (
    <div className={styles.formGroup}>
      <label htmlFor={name}>{formatLabel(name)}:</label>
      <select
        id={name}
        name={name}
        value={multiple ? (formData[name] as string[]) : (formData[name] as string)}
        onChange={multiple ? (e) => handleMultiSelect(e, name) : handleChange}
        multiple={multiple}
        required={!multiple}
      >
        {!multiple && <option value="">Select {formatLabel(name)}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {formatLabel(option)}
          </option>
        ))}
      </select>
      {errors[name] && <span className={styles.error}>{errors[name]}</span>}
    </div>
  );

  const renderBasicInfo = () => (
    <>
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

      {renderSelect('discipline', Object.values(Discipline))}
      {renderSelect('primaryType', Object.values(ExerciseType))}
      {renderSelect('difficulty', Object.values(Difficulty))}
    </>
  );

  const renderMusclesAndEquipment = () => (
    <>
      {renderSelect('primaryMuscleGroup', Object.values(MuscleGroup))}
      {renderSelect('secondaryMuscleGroups', Object.values(MuscleGroup), true)}
      {renderSelect('requiredEquipment', Object.values(Equipment), true)}
    </>
  );

  const renderInstructionsAndDetails = () => (
    <>
      <div className={styles.formGroup}>
        <label htmlFor="instructions">Instructions:</label>
        <textarea 
          id="instructions" 
          name="instructions" 
          value={formData.instructions.join('\n')} 
          onChange={(e) => setFormData({...formData, instructions: e.target.value.split('\n')})}
          className={styles.instructionsTextarea}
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
    </>
  );

  const renderLinks = () => (
    <>
      <div className={styles.formGroup}>
        <label htmlFor="wikiLink">Wiki Link:</label>
        <input type="url" id="wikiLink" name="wikiLink" value={formData.wikiLink} onChange={handleChange} />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="videoUrl">Video URL:</label>
        <input type="url" id="videoUrl" name="videoUrl" value={formData.videoUrl} onChange={handleChange} />
        {showPreviews && formData.videoUrl && <VideoPreview url={formData.videoUrl} />}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="imageUrl">Image URL:</label>
        <input type="url" id="imageUrl" name="imageUrl" value={formData.imageUrl} onChange={handleChange} />
        {showPreviews && formData.imageUrl && <ImagePreview url={formData.imageUrl} />}
      </div>
    </>
  );

  const handleTagChange = (newTags: string[]) => {
    setFormData({ ...formData, tags: newTags });
    setHasUnsavedChanges(true);
  };

  const renderTags = () => (
    <div className={styles.formGroup}>
      <label htmlFor="tags">Tags:</label>
      <TagInput
        tags={formData.tags}
        onChange={handleTagChange}
        suggestions={['strength', 'cardio', 'flexibility', 'balance', 'core', 'upperBody', 'lowerBody', 'fullBody']}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {hasUnsavedChanges && (
        <div className={styles.unsavedChanges}>You have unsaved changes</div>
      )}
      <div className={styles.tabs}>
        <button type="button" onClick={() => setActiveTab('basic')} className={activeTab === 'basic' ? styles.activeTab : ''}>Basic Info</button>
        <button type="button" onClick={() => setActiveTab('muscles')} className={activeTab === 'muscles' ? styles.activeTab : ''}>Muscles & Equipment</button>
        <button type="button" onClick={() => setActiveTab('instructions')} className={activeTab === 'instructions' ? styles.activeTab : ''}>Instructions & Details</button>
        <button type="button" onClick={() => setActiveTab('links')} className={activeTab === 'links' ? styles.activeTab : ''}>Links</button>
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'basic' && renderBasicInfo()}
        {activeTab === 'muscles' && renderMusclesAndEquipment()}
        {activeTab === 'instructions' && renderInstructionsAndDetails()}
        {activeTab === 'links' && renderLinks()}
        {activeTab === 'tags' && renderTags()}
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
