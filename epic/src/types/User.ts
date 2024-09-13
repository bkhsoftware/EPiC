export interface UserProfile {
  id?: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number; // in cm
  weight: number; // in kg
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced';
  goals: ('weight loss' | 'muscle gain' | 'endurance' | 'flexibility')[];
  preferredExerciseTypes: ('cardio' | 'strength' | 'flexibility' | 'balance')[];
  limitations: string[];
  workoutDaysPerWeek: number;
  availableEquipment: string[];
}
