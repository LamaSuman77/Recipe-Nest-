import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import authService from '../services/authService';

// Global authentication context for login state and role-based UI.
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('recipeNestUser');
    if (saved) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = async (payload) => {
    try {
      const data = await authService.login(payload);
      setUser(data);
      localStorage.setItem('recipeNestUser', JSON.stringify(data));
      localStorage.setItem('recipeNestToken', data.token);
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    }
  };

  const register = async (payload) => {
    try {
      const data = await authService.register(payload);
      setUser(data);
      localStorage.setItem('recipeNestUser', JSON.stringify(data));
      localStorage.setItem('recipeNestToken', data.token);
      return data;
    } catch (error) {
      if (!error.response) {
        toast.error('Cannot reach server. Please ensure backend is running on port 5000.');
      } else {
        toast.error(error.response?.data?.message || 'Registration failed');
      }
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('recipeNestUser');
    localStorage.removeItem('recipeNestToken');
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
