import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('lms_token');
    const saved = localStorage.getItem('lms_user');
    if (token && saved) {
      setUser(JSON.parse(saved));
      authAPI.getMe().then(r => setUser(r.data.user)).catch(() => logout()).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('lms_token', data.token);
    localStorage.setItem('lms_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (profileData) => {
    try {
      console.log('🔄 AuthContext.updateProfile called');
      const { data } = await authAPI.updateProfile(profileData);
      console.log('✅ API response received:', data.user);
      
      localStorage.setItem('lms_user', JSON.stringify(data.user));
      setUser(data.user);
      console.log('💾 localStorage updated');
      return data.user;
    } catch (error) {
      console.error('❌ updateProfile error:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
