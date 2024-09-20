import React, { useState, useEffect } from 'react';
import styles from './WorkoutPlanManager.module.css';

interface WorkoutDay {
  dayOfWeek: string;
  exercises: {
    id: string;
    name: string;
    durationInMinutes: number;
    caloriesBurnedPerMinute: number;
  }[];
}

interface WorkoutPlan {
  id: string;
  name: string;
  days: WorkoutDay[];
  week: number;
}

interface WorkoutPlanManagerProps {
  currentPlan: WorkoutPlan | null;
  onLoadPlan: (plan: WorkoutPlan) => void;
}

const WorkoutPlanManager: React.FC<WorkoutPlanManagerProps> = ({ currentPlan, onLoadPlan }) => {
  const [savedPlans, setSavedPlans] = useState<WorkoutPlan[]>([]);
  const [planName, setPlanName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedPlans = localStorage.getItem('workoutPlans');
      if (storedPlans) {
        setSavedPlans(JSON.parse(storedPlans));
      }
    } catch (err) {
      setError('Failed to load saved plans. Please try refreshing the page.');
      console.error(err);
    }
  }, []);

  const savePlan = () => {
    if (!currentPlan) return;
    if (!planName.trim()) {
      setError('Please enter a name for the workout plan');
      return;
    }

    try {
      const newPlan: WorkoutPlan = {
        ...currentPlan,
        id: Date.now().toString(),
        name: planName,
      };

      const updatedPlans = [...savedPlans, newPlan];
      setSavedPlans(updatedPlans);
      localStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
      setPlanName('');
      setError(null);
    } catch (err) {
      setError('Failed to save the workout plan. Please try again.');
      console.error(err);
    }
  };

  const deletePlan = (id: string) => {
    try {
      const updatedPlans = savedPlans.filter(plan => plan.id !== id);
      setSavedPlans(updatedPlans);
      localStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
      setError(null);
    } catch (err) {
      setError('Failed to delete the workout plan. Please try again.');
      console.error(err);
    }
  };

  return (
    <div className={styles.container}>
      <h3>Workout Plan Manager</h3>
      {currentPlan && (
        <div className={styles.savePlan}>
          <input
            type="text"
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            placeholder="Enter plan name"
            className={styles.input}
          />
          <button onClick={savePlan} className={styles.button}>Save Current Plan</button>
        </div>
      )}
      <h4>Saved Plans</h4>
      <ul className={styles.planList}>
        {savedPlans.map(plan => (
          <li key={plan.id} className={styles.planItem}>
            <span>{plan.name}</span>
            <div>
              <button onClick={() => onLoadPlan(plan)} className={styles.loadButton}>Load</button>
              <button onClick={() => deletePlan(plan.id)} className={styles.deleteButton}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
};

export default WorkoutPlanManager;
