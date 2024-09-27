// src/__tests__/components/ExerciseManager/SearchFilter.test.tsx

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import SearchFilter from '../../../components/ExerciseManager/SearchFilter';

describe('SearchFilter', () => {
  const mockSetSearchTerm = jest.fn();
  const mockSetFilterOptions = jest.fn();

  const initialFilterOptions = {
    difficulty: '',
    equipment: '',
    category: '',
    type: '',
    muscleGroup: '',
  };

  beforeEach(() => {
    render(
      <SearchFilter
        searchTerm=""
        setSearchTerm={mockSetSearchTerm}
        filterOptions={initialFilterOptions}
        setFilterOptions={mockSetFilterOptions}
        className="test-class"
      />
    );
  });

  test('updates search term on input change', () => {
    const searchInput = screen.getByPlaceholderText('Search exercises...');
    fireEvent.change(searchInput, { target: { value: 'push-up' } });
    expect(mockSetSearchTerm).toHaveBeenCalledWith('push-up');
  });

  test('updates filter options on select change', () => {
    const difficultySelect = screen.getByLabelText('All Difficultys');
    fireEvent.change(difficultySelect, { target: { value: 'beginner' } });
    expect(mockSetFilterOptions).toHaveBeenCalledWith({
      ...initialFilterOptions,
      difficulty: 'beginner',
    });
  });

  test('clears all filters when clear button is clicked', () => {
    const clearButton = screen.getByText('Clear Filters');
    fireEvent.click(clearButton);
    expect(mockSetSearchTerm).toHaveBeenCalledWith('');
    expect(mockSetFilterOptions).toHaveBeenCalledWith(initialFilterOptions);
  });

  test('applies custom class to container', () => {
    const container = screen.getByTestId('search-filter');
    expect(container).toHaveClass('test-class');
  });
});
