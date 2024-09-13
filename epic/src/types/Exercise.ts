export interface Exercise {
  id: string;
  name: string;
  description: string;
  muscleGroups: string[];
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  type: 'strength' | 'cardio' | 'flexibility' | 'balance';
  instructions: string[];
  durationInMinutes: number;
  caloriesBurnedPerMinute: number;
}
