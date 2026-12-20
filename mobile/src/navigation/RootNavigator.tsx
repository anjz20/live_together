import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Camera, Gamepad2, Heart, Home, MessageCircle } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { GamesHubScreen } from '../screens/games/GamesHubScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { MemoriesScreen } from '../screens/memories/MemoriesScreen';
import { OpenWhenLettersScreen } from '../screens/memories/OpenWhenLettersScreen';
import { PairingScreen } from '../screens/pairing/PairingScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { BucketListScreen } from '../screens/together/BucketListScreen';
import { DailyQuestionsScreen } from '../screens/together/DailyQuestionsScreen';
import { VirtualGiftsScreen } from '../screens/together/VirtualGiftsScreen';
import { TogetherHubScreen } from '../screens/together/TogetherHubScreen';
import { RootState } from '../store';
import { useTheme } from '../theme/ThemeProvider';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          position: 'absolute',
          bottom: 14,
          left: 16,
          right: 16,
          backgroundColor: theme.colors.card,
          borderTopWidth: 0,
          borderRadius: 24,
          height: 62,
          paddingBottom: 8,
          shadowColor: '#38263D',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 14,
          elevation: 8,
        },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }} />
      <Tab.Screen name="Chat" component={ChatScreen} options={{ tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} /> }} />
      <Tab.Screen name="Play" component={GamesHubScreen} options={{ tabBarIcon: ({ color, size }) => <Gamepad2 color={color} size={size} /> }} />
      <Tab.Screen name="Together" component={TogetherHubScreen} options={{ tabBarIcon: ({ color, size }) => <Heart color={color} size={size} /> }} />
      <Tab.Screen name="Memories" component={MemoriesScreen} options={{ tabBarIcon: ({ color, size }) => <Camera color={color} size={size} /> }} />
    </Tab.Navigator>
  );
}

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, user } = useSelector((s: RootState) => s.auth);
  const coupleId = useSelector((s: RootState) => s.couple.id) || user?.coupleId;
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1400);
    return () => clearTimeout(t);
  }, []);

  if (showSplash) return <SplashScreen />;
  if (!isAuthenticated && showOnboarding) return <OnboardingScreen onDone={() => setShowOnboarding(false)} />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        ) : !coupleId ? (
          <Stack.Screen name="Pairing" component={PairingScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="OpenWhenLetters" component={OpenWhenLettersScreen} />
            <Stack.Screen name="BucketList" component={BucketListScreen} />
            <Stack.Screen name="DailyQuestions" component={DailyQuestionsScreen} />
            <Stack.Screen name="VirtualGifts" component={VirtualGiftsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
