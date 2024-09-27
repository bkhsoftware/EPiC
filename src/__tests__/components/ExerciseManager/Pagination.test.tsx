// src/__tests__/components/ExerciseManager/Pagination.test.tsx

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import Pagination from '../../../components/ExerciseManager/Pagination';

describe('Pagination', () => {
  const mockPaginate = jest.fn();

  beforeEach(() => {
    render(
      <Pagination
        itemsPerPage={10}
        totalItems={100}
        paginate={mockPaginate}
        currentPage={1}
        className="test-class"
      />
    );
  });

  test('renders correct number of page buttons', () => {
    const pageButtons = screen.getAllByRole('link');
    expect(pageButtons).toHaveLength(10); // 100 items / 10 items per page = 10 pages
  });

  test('calls paginate function with correct page number when a page button is clicked', () => {
    fireEvent.click(screen.getByText('2'));
    expect(mockPaginate).toHaveBeenCalledWith(2);
  });

  test('applies active class to current page button', () => {
    const currentPageButton = screen.getByText('1').closest('a');
    expect(currentPageButton).toHaveClass('active');
  });

  test('applies custom class to pagination container', () => {
    const paginationContainer = screen.getByRole('navigation').firstChild;
    expect(paginationContainer).toHaveClass('test-class');
  });
});
