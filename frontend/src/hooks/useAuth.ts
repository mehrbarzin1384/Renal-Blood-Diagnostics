import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';

export interface User {
  user_id: number;
  username: string;
  role: string;
  hospital_id?: number | null;
  patient_id?: number | null;
  national_code?: string | null;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    apiClient.get('/auth/me')
      .then((res) => {
        const saved = localStorage.getItem('user');
        const prev = saved ? JSON.parse(saved) : {};
        const merged = { ...prev, ...res.data };
        setUser(merged);
        localStorage.setItem('user', JSON.stringify(merged));
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    isAdmin: user?.role === 'admin',
    isCoordinator: user?.role === 'coordinator' || user?.role === 'admin',
  };
}
