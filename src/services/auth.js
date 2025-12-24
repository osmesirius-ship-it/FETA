import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID', // You'll need to get this from Google Cloud Console
  offlineAccess: true,
});

const AUTH_STORAGE_KEY = '@FETA_auth';

export const AuthService = {
  // Google Sign-In
  signInWithGoogle: async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      
      // Store user data in AsyncStorage
      const userData = {
        id: userInfo.user.id,
        email: userInfo.user.email,
        name: userInfo.user.name,
        photo: userInfo.user.photo,
        provider: 'google',
        token: userInfo.idToken,
      };
      
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return { success: false, error: 'User cancelled the login flow' };
      } else if (error.code === statusCodes.IN_PROGRESS) {
        return { success: false, error: 'Sign in is in progress already' };
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return { success: false, error: 'Play services not available or outdated' };
      } else {
        console.error('Google Sign-In Error:', error);
        return { success: false, error: error.message };
      }
    }
  },

  // Apple Sign-In
  signInWithApple: async () => {
    try {
      // Performs login request
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [
          appleAuth.Scope.EMAIL,
          appleAuth.Scope.FULL_NAME,
        ],
      });

      // Ensure Apple returned a user identityToken
      if (!appleAuthRequestResponse.identityToken) {
        return { success: false, error: 'Apple Sign-In failed - no identify token returned' };
      }

      const { email, fullName } = appleAuthRequestResponse;
      
      // Create a user object with the data from Apple
      const userData = {
        id: appleAuthRequestResponse.user, // This is a unique identifier for the user
        email: email || `${appleAuthRequestResponse.user}@privaterelay.appleid.com`,
        name: fullName ? `${fullName.givenName || ''} ${fullName.familyName || ''}`.trim() : 'Apple User',
        provider: 'apple',
        token: appleAuthRequestResponse.identityToken,
      };

      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (error) {
      if (error.code === appleAuth.Error.CANCELED) {
        return { success: false, error: 'User cancelled Apple Sign In' };
      } else {
        console.error('Apple Sign-In Error:', error);
        return { success: false, error: error.message };
      }
    }
  },

  // Sign out
  signOut: async () => {
    try {
      // Sign out from Google if signed in with Google
      const isSignedIn = await GoogleSignin.isSignedIn();
      if (isSignedIn) {
        await GoogleSignin.signOut();
      }
      
      // Clear stored auth data
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      return { success: false, error: error.message };
    }
  },

  // Check if user is signed in
  isSignedIn: async () => {
    try {
      const userData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      return userData !== null ? { isSignedIn: true, user: JSON.parse(userData) } : { isSignedIn: false };
    } catch (error) {
      console.error('Error checking auth status:', error);
      return { isSignedIn: false, error: error.message };
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const userData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  },
};

export default AuthService;
