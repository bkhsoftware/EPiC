// src/__tests__/components/UserProfile/UserProfileForm.test.tsx

import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import UserProfileForm from '../../../components/UserProfile/UserProfileForm';

describe('UserProfileForm', () => {
  const mockOnSubmit = jest.fn();

  const fillForm = () => {
    fireEvent.change(screen.getByLabelText('Name:'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByLabelText('Age:'), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText('Gender:'), { target: { value: 'male' } });
    fireEvent.change(screen.getByLabelText('Height (cm):'), { target: { value: '180' } });
    fireEvent.change(screen.getByLabelText('Weight (kg):'), { target: { value: '75' } });
    fireEvent.change(screen.getByLabelText('Fitness Level:'), { target: { value: 'intermediate' } });
    fireEvent.change(screen.getByLabelText('Goals:'), { target: { value: ['weight loss', 'muscle gain'] } });
    fireEvent.change(screen.getByLabelText('Preferred Exercise Types:'), { target: { value: ['cardio', 'strength'] } });
    fireEvent.change(screen.getByLabelText('Limitations (comma-separated):'), { target: { value: 'knee pain, back injury' } });
    fireEvent.change(screen.getByLabelText('Workout Days Per Week:'), { target: { value: '4' } });
    fireEvent.click(screen.getByLabelText('Dumbbells'));
    fireEvent.click(screen.getByLabelText('Resistance Bands'));
  };

  beforeEach(() => {
    render(<UserProfileForm onSubmit={mockOnSubmit} />);
  });

  test('renders all form fields', () => {
    expect(screen.getByLabelText('Name:')).toBeInTheDocument();
    expect(screen.getByLabelText('Age:')).toBeInTheDocument();
    expect(screen.getByLabelText('Gender:')).toBeInTheDocument();
    expect(screen.getByLabelText('Height (cm):')).toBeInTheDocument();
    expect(screen.getByLabelText('Weight (kg):')).toBeInTheDocument();
    expect(screen.getByLabelText('Fitness Level:')).toBeInTheDocument();
    expect(screen.getByLabelText('Goals:')).toBeInTheDocument();
    expect(screen.getByLabelText('Preferred Exercise Types:')).toBeInTheDocument();
    expect(screen.getByLabelText('Limitations (comma-separated):')).toBeInTheDocument();
    expect(screen.getByLabelText('Workout Days Per Week:')).toBeInTheDocument();
    expect(screen.getByText('Available Equipment:')).toBeInTheDocument();
  });

  test('submits form with valid data', async () => {
    render(<UserProfileForm onSubmit={mockOnSubmit} />);
    fillForm();
    fireEvent.click(screen.getByText('Save Profile'));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
        name: 'John Doe',
        age: 30,
        gender: 'male',
        height: 180,
        weight: 75,
        fitnessLevel: 'intermediate',
        goals: ['weight loss', 'muscle gain'],
        preferredExerciseTypes: ['cardio', 'strength'],
        limitations: ['knee pain', 'back injury'],
        workoutDaysPerWeek: 4,
        availableEquipment: ['Dumbbells', 'Resistance Bands'],
      }));
    });
  });

  test('displays error messages for invalid data', async () => {
    fireEvent.click(screen.getByText('Save Profile'));

    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeInTheDocument();
      expect(screen.getByText('Age must be between 1 and 120')).toBeInTheDocument();
      expect(screen.getByText('Height must be between 1 and 300 cm')).toBeInTheDocument();
      expect(screen.getByText('Weight must be between 1 and 500 kg')).toBeInTheDocument();
      expect(screen.getByText('Select at least one goal')).toBeInTheDocument();
      expect(screen.getByText('Select at least one exercise type')).toBeInTheDocument();
    });
  });

  test('pre-fills form when initialProfile is provided', () => {
    const initialProfile = {
      name: 'Jane Doe',
      age: 25,
      gender: 'female',
      height: 165,
      weight: 60,
      fitnessLevel: 'beginner',
      goals: ['weight loss'],
      preferredExerciseTypes: ['yoga'],
      limitations: [],
      workoutDaysPerWeek: 3,
      availableEquipment: ['Yoga Mat'],
    };

    render(<UserProfileForm onSubmit={mockOnSubmit} initialProfile={initialProfile} />);

    expect(screen.getByLabelText('Name:')).toHaveValue('Jane Doe');
    expect(screen.getByLabelText('Age:')).toHaveValue(25);
    expect(screen.getByLabelText('Gender:')).toHaveValue('female');
    expect(screen.getByLabelText('Height (cm):')).toHaveValue(165);
    expect(screen.getByLabelText('Weight (kg):')).toHaveValue(60);
    expect(screen.getByLabelText('Fitness Level:')).toHaveValue('beginner');
    expect(screen.getByLabelText('Workout Days Per Week:')).toHaveValue('3');
    expect(screen.getByLabelText('Yoga Mat')).toBeChecked();
  });

  test('handles submission errors', async () => {
    const mockOnSubmitWithError = jest.fn().mockRejectedValue(new Error('Submission failed'));
    render(<UserProfileForm onSubmit={mockOnSubmitWithError} />);

    fillForm();
    fireEvent.click(screen.getByText('Save Profile'));

    await waitFor(() => {
      expect(screen.getByText('Failed to save profile. Please try again.')).toBeInTheDocument();
    });
  });
});
