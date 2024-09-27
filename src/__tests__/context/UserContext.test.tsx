// src/__tests__/context/UserContext.test.tsx

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { UserProvider, useUser } from '../../context/UserContext';
import * as userService from '../../services/userService';

jest.mock('../../services/userService');

describe('UserContext', () => {
  const TestComponent = () => {
    const { userProfile, isLoading, error } = useUser();
    if (isLoading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;
    if (!userProfile) return <div>No user profile</div>;
    return <div>User: {userProfile.name}</div>;
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('provides user profile to child components', async () => {
    (userService.getUserProfile as jest.Mock).mockResolvedValue({ name: 'John Doe' });

    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('User: John Doe')).toBeInTheDocument();
    });
  });

  test('handles errors', async () => {
    (userService.getUserProfile as jest.Mock).mockRejectedValue(new Error('Failed to fetch user'));

    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Error: Failed to fetch user')).toBeInTheDocument();
    });
  });
});
