// src/__tests__/components/ExerciseManager/ExerciseManager.test.tsx

import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import ExerciseManager from '../../../components/ExerciseManager/ExerciseManager';
import * as exerciseService from '../../../services/exerciseService';

jest.mock('../../../services/exerciseService');

describe('ExerciseManager', () => {
  const mockExercises = [
    { id: '1', name: 'Push-up', type: 'strength', description: 'Basic push-up', durationInMinutes: 5, caloriesBurnedPerMinute: 10 },
    { id: '2', name: 'Running', type: 'cardio', description: 'Jogging', durationInMinutes: 30, caloriesBurnedPerMinute: 15 },
  ];

  beforeEach(() => {
    (exerciseService.getExercises as jest.Mock).mockResolvedValue(mockExercises);
    (exerciseService.addExercise as jest.Mock).mockImplementation((exercise) => Promise.resolve({ ...exercise, id: '3' }));
    (exerciseService.updateExercise as jest.Mock).mockImplementation((id, exercise) => Promise.resolve({ ...exercise, id }));
    (exerciseService.deleteExercise as jest.Mock).mockResolvedValue(undefined);
  });

  test('loads and displays exercises', async () => {
    render(<ExerciseManager />);
    await waitFor(() => {
      expect(screen.getByText('Push-up - strength')).toBeInTheDocument();
      expect(screen.getByText('Running - cardio')).toBeInTheDocument();
    });
  });

  test('adds a new exercise', async () => {
    render(<ExerciseManager />);
    fireEvent.click(screen.getByText('Add New Exercise'));
    fireEvent.change(screen.getByLabelText('Name:'), { target: { value: 'Squat' } });
    fireEvent.change(screen.getByLabelText('Description:'), { target: { value: 'Basic squat' } });
    fireEvent.change(screen.getByLabelText('Duration (minutes):'), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText('Calories Burned Per Minute:'), { target: { value: '12' } });
    fireEvent.click(screen.getByText('Add Exercise'));

    await waitFor(() => {
      expect(exerciseService.addExercise).toHaveBeenCalled();
      expect(screen.getByText('Squat - strength')).toBeInTheDocument();
    });
  });

  test('updates an existing exercise', async () => {
    render(<ExerciseManager />);
    await waitFor(() => {
      fireEvent.click(screen.getAllByText('Edit')[0]);
    });
    fireEvent.change(screen.getByLabelText('Name:'), { target: { value: 'Modified Push-up' } });
    fireEvent.click(screen.getByText('Update Exercise'));

    await waitFor(() => {
      expect(exerciseService.updateExercise).toHaveBeenCalled();
      expect(screen.getByText('Modified Push-up - strength')).toBeInTheDocument();
    });
  });

  test('deletes an exercise', async () => {
    render(<ExerciseManager />);
    await waitFor(() => {
      fireEvent.click(screen.getAllByText('Delete')[0]);
    });

    await waitFor(() => {
      expect(exerciseService.deleteExercise).toHaveBeenCalledWith('1');
      expect(screen.queryByText('Push-up - strength')).not.toBeInTheDocument();
    });
  });

  test('filters exercises', async () => {
    render(<ExerciseManager />);
    await waitFor(() => {
      fireEvent.change(screen.getByPlaceholderText('Search exercises...'), { target: { value: 'push' } });
    });

    expect(screen.getByText('Push-up - strength')).toBeInTheDocument();
    expect(screen.queryByText('Running - cardio')).not.toBeInTheDocument();
  });
});
