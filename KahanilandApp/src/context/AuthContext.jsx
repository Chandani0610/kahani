// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import sessionService from '../services/sessionService';
import authService from '../services/authService';
import { setOnSessionExpired, clearApiCache } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize session on mount
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const { isLoggedIn, user: loadedUser } = await sessionService.loadSession();
        if (isMounted && isLoggedIn && loadedUser) {
          setUser(loadedUser);
          setToken(loadedUser.token || sessionService.getToken());
        }
      } catch (err) {
        console.warn('[AuthContext] Session init error:', err?.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initAuth();

    // Hook sessionService state changes
    const unsubscribe = sessionService.subscribe((updatedUser) => {
      if (isMounted) {
        if (updatedUser?.id && updatedUser?.name !== 'Guest Explorer') {
          setUser(updatedUser);
          setToken(updatedUser.token || null);
        } else {
          setUser(null);
          setToken(null);
        }
      }
    });

    // 4-Hour Token Expiration Listener (Section 18, 35, 46)
    setOnSessionExpired(async (data) => {
      console.warn('[AuthContext] 4-hour session expired:', data?.message);
      try {
        await sessionService.logout();
      } catch (_) {}
      if (isMounted) {
        setUser(null);
        setToken(null);
        Alert.alert(
          'Session Expired',
          'Your 4-hour session has expired. Please log in again to continue.',
          [{ text: 'OK' }]
        );
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Standard Login (delegates to unified mobile authService -> /api/app-users/login)
  const login = useCallback(async (identifier, password) => {
    try {
      setIsLoading(true);
      const responseData = await authService.loginAppUser(identifier, password);
      const returnedUser = responseData?.user || responseData?.data?.user;
      const returnedToken = responseData?.token || responseData?.data?.token;

      if (!returnedUser || !returnedToken) {
        throw new Error(responseData?.message || 'Login failed: Invalid server response');
      }

      const sessionData = {
        ...returnedUser,
        token: returnedToken,
      };

      setUser(sessionData);
      setToken(returnedToken);
      return sessionData;
    } catch (err) {
      const msg = err?.message || err?.response?.data?.message || 'Login failed';
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Standard Register (delegates to unified mobile authService -> /api/app-users/register)
  const register = useCallback(async (userData) => {
    try {
      setIsLoading(true);
      const responseData = await authService.registerAppUser(userData);
      const returnedUser = responseData?.user || responseData?.data?.user;
      const returnedToken = responseData?.token || responseData?.data?.token;

      if (!returnedUser || !returnedToken) {
        throw new Error(responseData?.message || 'Registration failed');
      }

      const sessionData = {
        ...returnedUser,
        token: returnedToken,
      };

      setUser(sessionData);
      setToken(returnedToken);
      return sessionData;
    } catch (err) {
      const msg = err?.message || err?.response?.data?.message || 'Registration failed';
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      clearApiCache();
      await sessionService.logout();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const isAuthenticated = Boolean(token && user?.id && user?.name !== 'Guest Explorer');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
