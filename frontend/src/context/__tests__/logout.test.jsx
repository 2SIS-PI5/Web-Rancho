import { renderHook, act } from '@testing-library/react-hooks';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../AuthContext';
import api from '../../services/api';
import * as authStorage from '../../services/authStorage';

jest.mock('../../services/api');

describe('logout behavior', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  function wrapper({ children }) {
    return <MemoryRouter>{children}</MemoryRouter>;
  }

  test('clears local auth immediately and attempts backend logout (network failure)', async () => {
    // arrange
    authStorage.saveStoredAuth('token', { id: 1, nome: 'User', email: 'a@b.com', role: 'ADMIN' });
    api.post.mockRejectedValueOnce(new Error('Network Error'));

    const { result } = renderHook(() => useAuth(), { wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider> });

    // act
    await act(async () => {
      await result.current.logout();
    });

    // assert local cleared
    expect(authStorage.readStoredAuth()).toBeNull();
    expect(result.current.autenticado).toBe(false);
    // backend attempted
    expect(api.post).toHaveBeenCalled();
  });
});
