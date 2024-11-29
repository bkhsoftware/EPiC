// src/components/ExerciseProgrammer/ProgramControls.tsx

import React from 'react';
import { Slider } from '../common/slider';
import { ProgramControlsProps } from '../../types';

const ProgramControls: React.FC<ProgramControlsProps> = ({
  defaultValues,
  onControlsChange
}) => {
  const handleChange = (key: keyof typeof defaultValues, value: number | object) => {
    onControlsChange({
      ...defaultValues,
      [key]: value
    });
  };

  return (
    <div className="space-y-6 p-4 bg-background rounded-lg shadow">
      <div>
        <label className="text-sm font-medium">
          Exercises per Session: {defaultValues.exercisesPerSession}
        </label>
        <Slider
          min={3}
          max={12}
          step={1}
          value={[defaultValues.exercisesPerSession]}
          onValueChange={([value]) => handleChange('exercisesPerSession', value)}
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-sm font-medium">
          Variety Level: {Math.round(defaultValues.varietyPreference * 100)}%
        </label>
        <Slider
          min={0}
          max={1}
          step={0.1}
          value={[defaultValues.varietyPreference]}
          onValueChange={([value]) => handleChange('varietyPreference', value)}
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-sm font-medium">
          Workout Intensity: {Math.round(defaultValues.intensityPreference * 100)}%
        </label>
        <Slider
          min={0}
          max={1}
          step={0.1}
          value={[defaultValues.intensityPreference]}
          onValueChange={([value]) => handleChange('intensityPreference', value)}
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-sm font-medium">
          Strength vs Cardio: {Math.round(defaultValues.strengthFocus * 100)}%
        </label>
        <Slider
          min={0}
          max={1}
          step={0.1}
          value={[defaultValues.strengthFocus]}
          onValueChange={([value]) => handleChange('strengthFocus', value)}
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-sm font-medium">
          Session Duration: {defaultValues.sessionDuration} minutes
        </label>
        <Slider
          min={15}
          max={120}
          step={5}
          value={[defaultValues.sessionDuration]}
          onValueChange={([value]) => handleChange('sessionDuration', value)}
          className="mt-2"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Sets Range</label>
        <Slider
          min={1}
          max={10}
          step={1}
          value={[defaultValues.setsPreference.min, defaultValues.setsPreference.max]}
          onValueChange={([min, max]) => handleChange('setsPreference', { min, max })}
          className="mt-2"
        />
        <div className="text-xs text-muted-foreground">
          Min: {defaultValues.setsPreference.min}, Max: {defaultValues.setsPreference.max}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Reps Range</label>
        <Slider
          min={1}
          max={30}
          step={1}
          value={[defaultValues.repsPreference.min, defaultValues.repsPreference.max]}
          onValueChange={([min, max]) => handleChange('repsPreference', { min, max })}
          className="mt-2"
        />
        <div className="text-xs text-muted-foreground">
          Min: {defaultValues.repsPreference.min}, Max: {defaultValues.repsPreference.max}
        </div>
      </div>
    </div>
  );
};

export default ProgramControls;
