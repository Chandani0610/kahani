import React, { Component, useEffect } from 'react';
import { StatusBar, Platform, View, Text, StyleSheet } from 'react-native';
import Orientation from 'react-native-orientation-locker';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { SubscriptionProvider } from './src/context/SubscriptionContext';
import contentSyncService from './src/services/contentSyncService';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.fallbackContainer}>
          <Text style={styles.fallbackTitle}>Something went wrong</Text>
          <Text style={styles.fallbackSubtitle}>Please restart the application.</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const initialMetrics = {
  frame: initialWindowMetrics?.frame || { x: 0, y: 0, width: 375, height: 812 },
  insets: {
    top: Math.max(
      initialWindowMetrics?.insets?.top || 0,
      Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0
    ),
    bottom: initialWindowMetrics?.insets?.bottom || 0,
    left: initialWindowMetrics?.insets?.left || 0,
    right: initialWindowMetrics?.insets?.right || 0,
  },
};

const appNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#ECE4FF',
  },
};

export default function App() {
  useEffect(() => {
    try {
      if (Orientation && typeof Orientation.lockToPortrait === 'function') {
        Orientation.lockToPortrait();
      }
    } catch (e) {
      console.warn('Orientation lock error:', e);
    }

    const stopSync = contentSyncService.start();
    return () => {
      if (typeof stopSync === 'function') stopSync();
    };
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <ErrorBoundary>
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <SubscriptionProvider>
              <NavigationContainer theme={appNavigationTheme}>
                <AppNavigator />
              </NavigationContainer>
            </SubscriptionProvider>
          </AuthProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 24,
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 8,
  },
  fallbackSubtitle: {
    fontSize: 14,
    color: '#6C757D',
    textAlign: 'center',
  },
});
