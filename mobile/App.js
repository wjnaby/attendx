/**
 * AttendX Mobile App Entry Point
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { AuthNavigator, AppNavigator } from './src/navigation';
import useAuthStore from './src/context/AuthStore';
import { colors } from './src/utils/theme';

export default function App() {
  const { isAuthenticated, isLoading, init } = useAuthStore();

  useEffect(() => { init(); }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.slate[950], alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.brand[500]} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
