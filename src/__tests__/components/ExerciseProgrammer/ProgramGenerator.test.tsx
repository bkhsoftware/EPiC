// src/__tests__/components/ExerciseProgrammer/ProgramGenerator.test.tsx

import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import ProgramGenerator from '../../../components/ExerciseProgrammer/ProgramGenerator';
import { UserContext } from '../../../context/UserContext';
import * as exerciseService from '../../../services/exerciseService';


jest.mock('../../../services/exerciseService');

const mockUserContext = {
  userProfile: {
    name: 'John Doe',
    age: 30,
    gender: 'male',
    height: 180,
    weight: 80,
    fitnessLevel: 'intermediate',
    goals: ['weight loss', 'muscle gain'],
    preferredExerciseTypes: ['cardio', 'strength'],
    limitations: [],
    workoutDaysPerWeek: 3,
    availableEquipment: ['dumbbell', 'resistance band'],
  },
  saveUserProfile: jest.fn(),
  isLoading: false,
  error: null,
};

const renderWithUserContext = (ui: React.ReactElement) => {
  return render(
    <UserContext.Provider value={mockUserContext}>
      {ui}
    </UserContext.Provider>
  );
};

describe('ProgramGenerator', () => {
  test('renders generate button when user profile is available', () => {
    renderWithUserContext(<ProgramGenerator />);
    expect(screen.getByText('Generate Workout Plan')).toBeInTheDocument();
  });

  test('generates a workout plan when button is clicked', async () => {
    renderWithUserContext(<ProgramGenerator />);
    fireEvent.click(screen.getByText('Generate Workout Plan'));

    await waitFor(() => {
      expect(screen.getByText('Your Workout Plan - Week 1')).toBeInTheDocument();
      expect(screen.getAllByText(/Monday|Wednesday|Friday/).length).toBe(3);
    });
  });

  test('displays exercises in the generated plan', async () => {
    renderWithUserContext(<ProgramGenerator />);
    fireEvent.click(screen.getByText('Generate Workout Plan'));

    await waitFor(() => {
      expect(screen.getByText('Push-up')).toBeInTheDocument();
      expect(screen.getByText('Running')).toBeInTheDocument();
      expect(screen.getByText('Dumbbell Curl')).toBeInTheDocument();
    });
  });

  test('displays message when user profile is not available', () => {
    renderWithUserContext(
      <UserContext.Provider value={{ userProfile: null, saveUserProfile: jest.fn(), isLoading: false, error: null }}>
        <ProgramGenerator />
      </UserContext.Provider>
    );
    expect(screen.getByText('Please complete your user profile to generate a workout plan.')).toBeInTheDocument();
  });

  test('handles errors when generating workout plan', async () => {
    (exerciseService.getFilteredExercises as jest.Mock).mockRejectedValue(new Error('Failed to fetch exercises'));
    
    renderWithUserContext(<ProgramGenerator />);
    fireEvent.click(screen.getByText('Generate Workout Plan'));

    await waitFor(() => {
      expect(screen.getByText('Failed to generate workout plan. Please try again.')).toBeInTheDocument();
    });
  });
});
