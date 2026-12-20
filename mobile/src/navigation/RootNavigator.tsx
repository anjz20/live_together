import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Camera, Gamepad2, Heart, Home, MessageCircle } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FloatingTabBar } from '../components/navigation/FloatingTabBar';
import { api } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import { setCoupleData } from '../store/coupleSlice';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { CoupleQuizScreen } from '../screens/games/CoupleQuizScreen';
import { GamesHubScreen } from '../screens/games/GamesHubScreen';
import { LudoScreen } from '../screens/games/LudoScreen';
import { TicTacToeScreen } from '../screens/games/TicTacToeScreen';
import { TruthOrDareScreen } from '../screens/games/TruthOrDareScreen';
import { WouldYouRatherScreen } from '../screens/games/WouldYouRatherScreen';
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
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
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
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((s: RootState) => s.auth);
  const coupleId = useSelector((s: RootState) => s.couple.id) || user?.coupleId;
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (isAuthenticated && coupleId) {
      connectSocket();
      api
        .get('/couples/me')
        .then((res) => {
          const c = res.data.data;
          if (!c) return;
          const partner = c.members?.find((m: any) => m._id !== user?.id);
          dispatch(
            setCoupleData({
              id: c._id,
              relationshipStartDate: c.relationshipStartDate,
              anniversaryDate: c.anniversaryDate,
              partner,
            }),
          );
        })
        .catch(() => {});
    }
    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, coupleId, dispatch, user?.id]);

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
            <Stack.Screen name="TicTacToe" component={TicTacToeScreen} />
            <Stack.Screen name="TruthOrDare" component={TruthOrDareScreen} />
            <Stack.Screen name="CoupleQuiz" component={CoupleQuizScreen} />
            <Stack.Screen name="WouldYouRather" component={WouldYouRatherScreen} />
            <Stack.Screen name="Ludo" component={LudoScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
