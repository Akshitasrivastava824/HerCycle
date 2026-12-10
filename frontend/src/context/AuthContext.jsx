import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, userApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hercycle_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('hercycle_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('hercycle_token')));
  const [authPopup, setAuthPopup] = useState(null);

  useEffect(() => {
    if (token) {
      userApi
        .getProfile()
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('hercycle_user', JSON.stringify(res.data));
        })
        .catch(() => {
          clearSession();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const persistSession = (jwt, userProfile) => {
    localStorage.setItem('hercycle_token', jwt);
    localStorage.setItem('hercycle_user', JSON.stringify(userProfile));
    setToken(jwt);
    setUser(userProfile);
  };

  const clearSession = () => {
    localStorage.removeItem('hercycle_token');
    localStorage.removeItem('hercycle_user');
    setToken(null);
    setUser(null);
  };

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    persistSession(res.data.token, res.data.user);
    setAuthPopup({
      type: 'login',
      title: `Welcome back, ${res.data.user.fullName}!`,
      message: "We're glad you're back. Your private menstrual health space and cycle insights are ready for you.",
      buttonText: 'Continue to Dashboard',
    });
    return res.data;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    persistSession(res.data.token, res.data.user);
    setAuthPopup({
      type: 'register',
      title: `Welcome to HerCycle, ${res.data.user.fullName}!`,
      message: 'Your account has been created successfully. Start logging your periods, symptoms, and cycle history privately.',
      buttonText: 'Get Started',
    });
    return res.data;
  };

  const loginWithGoogle = async (idToken) => {
    const res = await authApi.googleLogin(idToken);
    persistSession(res.data.token, res.data.user);
    setAuthPopup({
      type: 'google',
      title: `Welcome, ${res.data.user.fullName}!`,
      message: 'You have successfully signed in with your Google account. Your private health dashboard is ready.',
      buttonText: 'Continue to Dashboard',
    });
    return res.data;
  };

  const loginWithOAuthToken = async (jwt) => {
    localStorage.setItem('hercycle_token', jwt);
    setToken(jwt);
    const res = await userApi.getProfile();
    localStorage.setItem('hercycle_user', JSON.stringify(res.data));
    setUser(res.data);
    setAuthPopup({
      type: 'google',
      title: `Welcome, ${res.data.fullName}!`,
      message: 'You have successfully signed in with your Google account. Your private health dashboard is ready.',
      buttonText: 'Continue to Dashboard',
    });
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Stateless JWT logout
    }
    clearSession();
    setAuthPopup({
      type: 'logout',
      title: 'Logged Out Safely',
      message: 'You have been signed out of your HerCycle account. See you again soon!',
      buttonText: 'OK',
    });
  };

  const refreshProfile = async () => {
    const res = await userApi.getProfile();
    setUser(res.data);
    localStorage.setItem('hercycle_user', JSON.stringify(res.data));
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        authPopup,
        clearAuthPopup: () => setAuthPopup(null),
        login,
        register,
        loginWithGoogle,
        loginWithOAuthToken,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
