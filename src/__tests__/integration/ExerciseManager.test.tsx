// src/__tests__/integration/ExerciseManager.test.tsx

import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import ExerciseManager from '../../components/ExerciseManager/ExerciseManager';
import { getExercises, addExercise } from '../../services/exerciseService';

jest.mock('../../services/exerciseService');

describe('ExerciseManager Integration', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    (getExercises as jest.Mock).mockResolvedValue([]);
  });

  test('adds a new exercise and displays it in the list', async () => {
    (addExercise as jest.Mock).mockResolvedValue({
      id: '1',
      name: 'New Exercise',
      description: 'Test description',
      muscleGroups: ['Chest'],
      durationInMinutes: 10,
      caloriesBurnedPerMinute: 5,
    });

    render(<ExerciseManager />);

    await waitFor(() => {
      expect(screen.getByText(/add new exercise/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/add new exercise/i));

    // Fill out the form
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'New Exercise' } });
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Test description' } });
    fireEvent.change(screen.getByLabelText(/muscle groups/i), { target: { value: 'Chest' } });
    fireEvent.change(screen.getByLabelText(/duration/i), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText(/calories burned per minute/i), { target: { value: '5' } });

    // Submit the form
    fireEvent.click(screen.getByText(/add exercise/i));

    // Wait for the new exercise to appear in the list
    await waitFor(() => {
      expect(screen.getByText('New Exercise')).toBeInTheDocument();
    });
  });
});
