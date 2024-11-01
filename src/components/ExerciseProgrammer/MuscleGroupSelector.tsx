import React from 'react';
import { MuscleGroup } from '../../types';
import styles from './MuscleGroupSelector.module.css';

interface MuscleGroupSelectorProps {
  selectedMuscles: MuscleGroup[];
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

export default function MuscleGroupSelector({ selectedMuscles, onChange }: MuscleGroupSelectorProps) {
  const muscleGroups = {
    'Upper Body': [
      MuscleGroup.Chest,
      MuscleGroup.Back,
      MuscleGroup.Shoulders,
      MuscleGroup.Biceps,
      MuscleGroup.Triceps,
      MuscleGroup.Forearms,
    ],
    'Core': [
      MuscleGroup.Abs,
      MuscleGroup.Obliques,
      MuscleGroup.TransverseAbdominis,
      MuscleGroup.LowerBack,
    ],
    'Lower Body': [
      MuscleGroup.Quads,
      MuscleGroup.Hamstrings,
      MuscleGroup.Glutes,
      MuscleGroup.Calves,
      MuscleGroup.HipFlexors,
      MuscleGroup.Adductors,
      MuscleGroup.Abductors,
    ],
    'Other': [
      MuscleGroup.Neck,
      MuscleGroup.Diaphragm,
      MuscleGroup.FullBody,
    ],
  };

  const formatMuscleGroupName = (muscle: string) => {
    return muscle
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>
        Target Muscle Groups (Optional)
      </label>
      <select
        multiple
        onChange={onChange}
        value={selectedMuscles}
        className={styles.select}
        size={8}
      >
        {Object.entries(muscleGroups).map(([region, muscles]) => (
          <optgroup key={region} label={region}>
            {muscles.map(muscle => (
              <option key={muscle} value={muscle}>
                {formatMuscleGroupName(muscle)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <div className={styles.helpText}>
        Hold Ctrl (Cmd on Mac) to select multiple muscle groups
      </div>
    </div>
  );
}
