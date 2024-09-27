// src/__tests__/hooks/useUserProfile.test.ts

import { renderHook, act } from '@testing-library/react';
import { useUserProfile } from '../../hooks/useUserProfile';
import * as userService from '../../services/userService';

jest.mock('../../services/userService');

describe('useUserProfile', () => {
  const mockUser = {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
  };

  beforeEach(() => {
    (userService.getUserProfile as jest.Mock).mockResolvedValue(mockUser);
    (userService.updateUserProfile as jest.Mock).mockResolvedValue(mockUser);
  });

  it('fetches user profile on mount', async () => {
    const { result } = renderHook(() => useUserProfile());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBe(null);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.error).toBe(null);
  });

  it('handles fetch error', async () => {
    (userService.getUserProfile as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBe(null);
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Fetch failed');
  });

  it('updates user profile', async () => {
    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const updatedUser = { ...mockUser, name: 'Jane Doe' };

    act(() => {
      result.current.updateUser(updatedUser);
    });

    await waitFor(() => {
      expect(result.current.user).toEqual(updatedUser);
    });
  });

  it('handles update error', async () => {
    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    (userService.updateUserProfile as jest.Mock).mockRejectedValue(new Error('Update failed'));

    const updatedUser = { ...mockUser, name: 'Jane Doe' };

    await act(async () => {
      await expect(result.current.updateUser(updatedUser)).rejects.toThrow('Update failed');
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Update failed');
  });
});
