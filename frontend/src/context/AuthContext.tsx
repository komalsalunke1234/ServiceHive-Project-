import React, { createContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { IUser } from '../types';

interface AuthContextValue {
  token: string | null;
  user: IUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    if (!localStorage.getItem('token')) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
      setUser(null);
    }
    void refreshUser();
  }, [token]);

  async function login(email: string, password: string) {
    const res = await api.post('/api/auth/login', { email, password });
    setToken(res.data.token);
    if (res.data.user) {
      setUser(res.data.user);
    }
  }

  async function register(email: string, password: string, name?: string) {
    await api.post('/api/auth/register', { email, password, name });
    await login(email, password);
  }

  async function logout() {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // ignore logout failures
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
    }
  }

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout, refreshUser }),
    [loading, token, user]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
