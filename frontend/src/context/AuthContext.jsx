import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('oorum_token'));
  const [loading, setLoading] = useState(true);
  const [authConnectionError, setAuthConnectionError] = useState('');

  const initAuth = useCallback(async () => {
    const storedToken = localStorage.getItem('oorum_token');
    if (!storedToken) {
      setUser(null);
      setToken(null);
      setAuthConnectionError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setAuthConnectionError('');
    try {
      const userData = await api.getMe();
      setUser(userData);
      setToken(storedToken);
    } catch (err) {
      console.error("Auth verification failed:", err);
      if (err?.isConnectionError || (err?.status && err.status >= 500)) {
        setAuthConnectionError(err.message || 'Unable to verify session with backend server.');
      } else {
        localStorage.removeItem('oorum_token');
        localStorage.removeItem('oorum_user');
        setUser(null);
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();

    const handleLogout = () => {
      setUser(null);
      setToken(null);
      setAuthConnectionError('');
    };

    window.addEventListener('oorum_auth_logout', handleLogout);
    return () => window.removeEventListener('oorum_auth_logout', handleLogout);
  }, [initAuth]);

  const handleAuthSuccess = (res) => {
    localStorage.setItem('oorum_token', res.access_token);
    setToken(res.access_token);
    setAuthConnectionError('');
    const userData = {
      user_id: res.user_id,
      email: res.email,
      role: res.role,
      profile: res.profile
    };
    setUser(userData);
    return userData;
  };

  const loginDonor = async (email, password) => {
    const res = await api.donorLogin({ email, password });
    return handleAuthSuccess(res);
  };

  const loginHospital = async (email, password) => {
    const res = await api.hospitalLogin({ email, password });
    return handleAuthSuccess(res);
  };

  const loginAdmin = async (email, password) => {
    const res = await api.adminLogin({ email, password });
    return handleAuthSuccess(res);
  };

  const registerDonor = async (data) => {
    const res = await api.donorRegister(data);
    return handleAuthSuccess(res);
  };

  const registerHospital = async (data) => {
    const res = await api.hospitalRegister(data);
    return handleAuthSuccess(res);
  };

  const logout = () => {
    localStorage.removeItem('oorum_token');
    localStorage.removeItem('oorum_user');
    setUser(null);
    setToken(null);
    setAuthConnectionError('');
  };

  const updateUserProfile = (newProfile) => {
    setUser(prev => prev ? { ...prev, profile: { ...prev.profile, ...newProfile } } : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      authConnectionError,
      refreshSession: initAuth,
      loginDonor,
      loginHospital,
      loginAdmin,
      registerDonor,
      registerHospital,
      logout,
      updateUserProfile,
      isAuthenticated: !!user,
      isDonor: user?.role === 'DONOR',
      isHospital: user?.role === 'HOSPITAL',
      isAdmin: user?.role === 'ADMIN'
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
