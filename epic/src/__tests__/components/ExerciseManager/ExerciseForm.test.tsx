// src/__tests__/components/ExerciseForm.test.tsx

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import ExerciseForm from '../../components/ExerciseManager/ExerciseForm';

describe('ExerciseForm', () => {
  const mockSubmit = jest.fn();
  const mockCancel = jest.fn();

  beforeEach(() => {
    render(<ExerciseForm onSubmit={mockSubmit} onCancel={mockCancel} />);
  });

  test('renders form fields', () => {
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/muscle groups/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/equipment/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/difficulty/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/instructions/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/calories burned per minute/i)).toBeInTheDocument();
  });

  test('submits form with valid data', async () => {
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Push-up' } });
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Basic push-up' } });
    fireEvent.change(screen.getByLabelText(/muscle groups/i), { target: { value: 'Chest, Triceps' } });
    fireEvent.change(screen.getByLabelText(/duration/i), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/calories burned per minute/i), { target: { value: '10' } });

    fireEvent.click(screen.getByText(/add exercise/i));

    expect(mockSubmit).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Push-up',
      description: 'Basic push-up',
      muscleGroups: ['Chest', 'Triceps'],
      durationInMinutes: 5,
      caloriesBurnedPerMinute: 10,
    }));
  });

  test('shows error messages for invalid data', async () => {
    fireEvent.click(screen.getByText(/add exercise/i));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/description is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/at least one muscle group is required/i)).toBeInTheDocument();
  });

  test('calls onCancel when cancel button is clicked', () => {
    fireEvent.click(screen.getByText(/cancel/i));
    expect(mockCancel).toHaveBeenCalled();
  });
});
