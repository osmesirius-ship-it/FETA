import React, { createContext, useState, useEffect, useContext } from 'react';
import AuthService from '../services/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already signed in
  useEffect(() => {
    checkSignedIn();
  }, []);

  const checkSignedIn = async () => {
    try {
      const { isSignedIn, user: currentUser } = await AuthService.isSignedIn();
      if (isSignedIn) {
        setUser(currentUser);
      }
    } catch (error) {
      console.error('Error checking sign-in status:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const { success, user: signedInUser, error: signInError } = await AuthService.signInWithGoogle();
      
      if (success) {
        setUser(signedInUser);
        return { success: true };
      } else {
        setError(signInError);
        return { success: false, error: signInError };
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signInWithApple = async () => {
    try {
      setLoading(true);
      const { success, user: signedInUser, error: signInError } = await AuthService.signInWithApple();
      
      if (success) {
        setUser(signedInUser);
        return { success: true };
      } else {
        setError(signInError);
        return { success: false, error: signInError };
      }
    } catch (error) {
      console.error('Apple Sign-In Error:', error);
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await AuthService.signOut();
      setUser(null);
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        signInWithGoogle,
        signInWithApple,
        signOut,
        isAuthenticated: !!user,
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
