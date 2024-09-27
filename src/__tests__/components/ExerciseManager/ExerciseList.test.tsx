// src/__tests__/components/ExerciseManager/ExerciseList.test.tsx

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import ExerciseList from '../../../components/ExerciseManager/ExerciseList';

describe('ExerciseList', () => {
  const mockExercises = [
    { id: '1', name: 'Push-up', type: 'strength' },
    { id: '2', name: 'Running', type: 'cardio' },
  ];
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

  beforeEach(() => {
    render(
      <ExerciseList
        exercises={mockExercises}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        className="test-class"
        itemClassName="item-class"
        editButtonClassName="edit-class"
        deleteButtonClassName="delete-class"
      />
    );
  });

  test('renders all exercises', () => {
    expect(screen.getByText('Push-up - strength')).toBeInTheDocument();
    expect(screen.getByText('Running - cardio')).toBeInTheDocument();
  });

  test('calls onEdit when edit button is clicked', () => {
    fireEvent.click(screen.getAllByText('Edit')[0]);
    expect(mockOnEdit).toHaveBeenCalledWith(mockExercises[0]);
  });

  test('calls onDelete when delete button is clicked', () => {
    fireEvent.click(screen.getAllByText('Delete')[0]);
    expect(mockOnDelete).toHaveBeenCalledWith('1');
  });

  test('applies correct CSS classes', () => {
    expect(screen.getByRole('list')).toHaveClass('test-class');
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('item-class');
    expect(screen.getAllByText('Edit')[0]).toHaveClass('edit-class');
    expect(screen.getAllByText('Delete')[0]).toHaveClass('delete-class');
  });
});
