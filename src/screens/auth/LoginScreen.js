import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useFonts } from 'expo-font';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/Logo';
import SocialLoginButton from '../../components/buttons/SocialLoginButton';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('client'); // 'client' or 'barber'
  const [loading, setLoading] = useState(false);
  const { signInWithGoogle, signInWithApple } = useAuth();

  const handleLogin = async () => {
    try {
      setLoading(true);
      // TODO: Implement email/password authentication with your local server
      console.log(`Logging in as ${userType} with:`, { email, password });
      // For now, just simulate a successful login
      // Replace this with actual authentication logic
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      Alert.alert('Login Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const { success, error } = await signInWithGoogle();
      if (!success) {
        Alert.alert('Google Sign In Error', error || 'Failed to sign in with Google');
      }
    } catch (error) {
      console.error('Google Sign In Error:', error);
      Alert.alert('Error', 'An error occurred during Google Sign In');
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setLoading(true);
      const { success, error } = await signInWithApple();
      if (!success) {
        Alert.alert('Apple Sign In Error', error || 'Failed to sign in with Apple');
      }
    } catch (error) {
      console.error('Apple Sign In Error:', error);
      Alert.alert('Error', 'An error occurred during Apple Sign In');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.logoContainer}>
        <Logo size={120} color="#4ECDC4" showText={false} />
        <Text style={styles.title}>FETA</Text>
        <Text style={styles.subtitle}>Professional Hair Care, On Demand</Text>
      </View>

      <View style={styles.toggleContainer}>
        <TouchableOpacity 
          style={[styles.toggleButton, userType === 'client' && styles.toggleButtonActive]}
          onPress={() => setUserType('client')}
        >
          <Text style={[styles.toggleText, userType === 'client' && styles.toggleTextActive]}>
            I'm a Client
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.toggleButton, userType === 'barber' && styles.toggleButtonActive]}
          onPress={() => setUserType('barber')}
        >
          <Text style={[styles.toggleText, userType === 'barber' && styles.toggleTextActive]}>
            I'm a {userType === 'barber' ? 'Barber' : 'Professional'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity style={styles.forgotPassword}>
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.loginButton, loading && styles.loginButtonDisabled]} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Log In</Text>
          )}
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.divider} />
        </View>

        <SocialLoginButton
          onPress={handleGoogleSignIn}
          iconName="logo-google"
          text="Continue with Google"
          color="#DB4437"
          loading={loading}
        />

        <SocialLoginButton
          onPress={handleAppleSignIn}
          iconName="logo-apple"
          text="Continue with Apple"
          color="#000"
          textColor="#fff"
          loading={loading}
        />

        <View style={styles.signupContainer}>
          <Text style={styles.signupText}>Don't have an account? </Text>
          <TouchableOpacity>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  // Logo styles are now handled by the Logo component
  title: {
    fontSize: 42,
    fontFamily: 'DancingScript-Bold',
    color: '#4ECDC4',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 30,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 30,
    padding: 5,
    marginBottom: 30,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#4ECDC4',
  },
  toggleText: {
    color: '#666',
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#fff',
  },
  formContainer: {
    flex: 1,
  },
  input: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 25,
  },
  forgotPasswordText: {
    color: '#4ECDC4',
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: '#4ECDC4',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: 30,
  },
  signupText: {
    color: '#666',
  },
  signupLink: {
    color: '#4ECDC4',
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    marginHorizontal: 10,
    color: '#999',
    fontSize: 14,
  },
});

export default LoginScreen;
