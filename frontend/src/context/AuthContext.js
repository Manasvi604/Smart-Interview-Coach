import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]         = useState(() => {
    try { return JSON.parse(localStorage.getItem('sic_user')); } catch { return null; }
  });
  const [token, setToken]       = useState(() => localStorage.getItem('sic_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verify = async () => {
      const storedToken = localStorage.getItem('sic_token');
      if (!storedToken) { setIsLoading(false); return; }
      try {
        const { data } = await api.get('/auth/profile');
        setUser(data.data.user);
        localStorage.setItem('sic_user', JSON.stringify(data.data.user));
      } catch {
        localStorage.removeItem('sic_token');
        localStorage.removeItem('sic_user');
        setUser(null);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };
    verify();
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { token: jwt, user: userData } = data.data;
    localStorage.setItem('sic_token', jwt);
    localStorage.setItem('sic_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    return data;
  }, []);

  const register = useCallback(async (name, email, password, jobRole) => {
    const { data } = await api.post('/auth/register', { name, email, password, jobRole });
    const { token: jwt, user: userData } = data.data;
    localStorage.setItem('sic_token', jwt);
    localStorage.setItem('sic_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sic_token');
    localStorage.removeItem('sic_user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export default AuthContext;