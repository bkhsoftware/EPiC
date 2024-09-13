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

  useEffect(() => {
    const storedPlans = localStorage.getItem('workoutPlans');
    if (storedPlans) {
      setSavedPlans(JSON.parse(storedPlans));
    }
  }, []);

  const savePlan = () => {
    if (!currentPlan) return;
    if (!planName.trim()) {
      alert('Please enter a name for the workout plan');
      return;
    }

    const newPlan: WorkoutPlan = {
      ...currentPlan,
      id: Date.now().toString(),
      name: planName,
    };

    const updatedPlans = [...savedPlans, newPlan];
    setSavedPlans(updatedPlans);
    localStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
    setPlanName('');
  };

  const deletePlan = (id: string) => {
    const updatedPlans = savedPlans.filter(plan => plan.id !== id);
    setSavedPlans(updatedPlans);
    localStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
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
    </div>
  );
};

export default WorkoutPlanManager;
