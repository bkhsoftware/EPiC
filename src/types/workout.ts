import { MuscleGroup } from './index';

export type MuscleGroupCategory = {
  Push: MuscleGroup[];
  Pull: MuscleGroup[];
  Legs: MuscleGroup[];
  Core: MuscleGroup[];
  Upper: MuscleGroup[];
  Lower: MuscleGroup[];
};

export const muscleCategories: MuscleGroupCategory = {
  Push: [
    MuscleGroup.Chest,
    MuscleGroup.Shoulders,
    MuscleGroup.Triceps
  ],
  Pull: [
    MuscleGroup.Back,
    MuscleGroup.Biceps,
    MuscleGroup.Forearms
  ],
  Legs: [
    MuscleGroup.Quads,
    MuscleGroup.Hamstrings,
    MuscleGroup.Glutes,
    MuscleGroup.Calves,
    MuscleGroup.HipFlexors
  ],
  Core: [
    MuscleGroup.Abs,
    MuscleGroup.Obliques,
    MuscleGroup.TransverseAbdominis,
    MuscleGroup.LowerBack
  ],
  Upper: [
    MuscleGroup.Chest,
    MuscleGroup.Back,
    MuscleGroup.Shoulders,
    MuscleGroup.Biceps,
    MuscleGroup.Triceps
  ],
  Lower: [
    MuscleGroup.Quads,
    MuscleGroup.Hamstrings,
    MuscleGroup.Glutes,
    MuscleGroup.Calves,
    MuscleGroup.HipFlexors,
    MuscleGroup.Adductors,
    MuscleGroup.Abductors
  ]
};

export const isInCategory = (muscle: MuscleGroup, category: keyof MuscleGroupCategory): boolean => {
  return muscleCategories[category].includes(muscle);
};

export const getMusclesInCategory = (category: keyof MuscleGroupCategory): MuscleGroup[] => {
  return muscleCategories[category];
};
