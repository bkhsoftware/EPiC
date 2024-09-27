// src/__tests__/components/ExerciseProgrammer/WorkoutPlanManager.test.tsx

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import WorkoutPlanManager from '../../../components/ExerciseProgrammer/WorkoutPlanManager';

describe('WorkoutPlanManager', () => {
  const mockCurrentPlan = {
    id: '1',
    name: 'Test Plan',
    days: [
      {
        dayOfWeek: 'Monday',
        exercises: [
          { id: '1', name: 'Push-up', durationInMinutes: 5, caloriesBurnedPerMinute: 10 },
        ],
      },
    ],
    week: 1,
  };

  const mockOnLoadPlan = jest.fn();

  beforeEach(() => {
    localStorage.clear();
    jest.spyOn(Storage.prototype, 'setItem');
    jest.spyOn(Storage.prototype, 'getItem');
  });

  test('renders save plan form when current plan is available', () => {
    render(<WorkoutPlanManager currentPlan={mockCurrentPlan} onLoadPlan={mockOnLoadPlan} />);
    expect(screen.getByPlaceholderText('Enter plan name')).toBeInTheDocument();
    expect(screen.getByText('Save Current Plan')).toBeInTheDocument();
  });

  test('saves current plan when save button is clicked', () => {
    render(<WorkoutPlanManager currentPlan={mockCurrentPlan} onLoadPlan={mockOnLoadPlan} />);
    fireEvent.change(screen.getByPlaceholderText('Enter plan name'), { target: { value: 'New Plan' } });
    fireEvent.click(screen.getByText('Save Current Plan'));

    expect(localStorage.setItem).toHaveBeenCalledWith('workoutPlans', expect.any(String));
    const savedPlans = JSON.parse(localStorage.getItem('workoutPlans') || '[]');
    expect(savedPlans[0].name).toBe('New Plan');
  });

  test('loads saved plans from localStorage', () => {
    const savedPlans = [{ id: '2', name: 'Saved Plan', days: [], week: 1 }];
    localStorage.setItem('workoutPlans', JSON.stringify(savedPlans));

    render(<WorkoutPlanManager currentPlan={null} onLoadPlan={mockOnLoadPlan} />);
    expect(screen.getByText('Saved Plan')).toBeInTheDocument();
  });

  test('calls onLoadPlan when load button is clicked', () => {
    const savedPlans = [{ id: '2', name: 'Saved Plan', days: [], week: 1 }];
    localStorage.setItem('workoutPlans', JSON.stringify(savedPlans));

    render(<WorkoutPlanManager currentPlan={null} onLoadPlan={mockOnLoadPlan} />);
    fireEvent.click(screen.getByText('Load'));

    expect(mockOnLoadPlan).toHaveBeenCalledWith(savedPlans[0]);
  });

  test('deletes a saved plan when delete button is clicked', () => {
    const savedPlans = [{ id: '2', name: 'Saved Plan', days: [], week: 1 }];
    localStorage.setItem('workoutPlans', JSON.stringify(savedPlans));

    render(<WorkoutPlanManager currentPlan={null} onLoadPlan={mockOnLoadPlan} />);
    fireEvent.click(screen.getByText('Delete'));

    expect(localStorage.setItem).toHaveBeenCalledWith('workoutPlans', '[]');
    expect(screen.queryByText('Saved Plan')).not.toBeInTheDocument();
  });

  test('displays error message when localStorage operations fail', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('localStorage error');
    });

    render(<WorkoutPlanManager currentPlan={mockCurrentPlan} onLoadPlan={mockOnLoadPlan} />);
    fireEvent.change(screen.getByPlaceholderText('Enter plan name'), { target: { value: 'New Plan' } });
    fireEvent.click(screen.getByText('Save Current Plan'));

    expect(screen.getByText('Failed to save the workout plan. Please try again.')).toBeInTheDocument();
  });
});
