import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [officer, setOfficer] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('evergreen_token');
    const storedUser = localStorage.getItem('evergreen_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setOfficer(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse cached user object');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token: newToken, officer: officerData } = res.data;

    localStorage.setItem('evergreen_token', newToken);
    localStorage.setItem('evergreen_user', JSON.stringify(officerData));

    setToken(newToken);
    setOfficer(officerData);
    return officerData;
  };

  const register = async (name, email, phone, password) => {
    const res = await API.post('/auth/register', { name, email, phone, password });
    const { token: newToken, officer: officerData } = res.data;

    localStorage.setItem('evergreen_token', newToken);
    localStorage.setItem('evergreen_user', JSON.stringify(officerData));

    setToken(newToken);
    setOfficer(officerData);
    return officerData;
  };

  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (e) {
      // Ignore logout request errors
    } finally {
      localStorage.removeItem('evergreen_token');
      localStorage.removeItem('evergreen_user');
      setToken(null);
      setOfficer(null);
    }
  };

  return (
    <AuthContext.Provider value={{ officer, token, isAuthenticated: !!token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
