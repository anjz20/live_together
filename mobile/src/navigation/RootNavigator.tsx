import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Camera, Gamepad2, Heart, Home, MessageCircle } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { FloatingTabBar } from '../components/navigation/FloatingTabBar';
import { CallHost } from '../components/overlays/CallHost';
import { GameInviteHost } from '../components/overlays/GameInviteHost';
import { GiftHost } from '../components/overlays/GiftHost';
import { InviteLinkHost } from '../components/overlays/InviteLinkHost';
import { ToastHost } from '../components/ui/Toast';
import { useAppDispatch, useAppSelector } from '../hooks/useAppStore';
import { useInviteLinks } from '../hooks/useInviteLinks';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { ConnectFourScreen } from '../screens/games/ConnectFourScreen';
import { CoupleQuizScreen } from '../screens/games/CoupleQuizScreen';
import { DrawAndGuessScreen } from '../screens/games/DrawAndGuessScreen';
import { GamesHubScreen } from '../screens/games/GamesHubScreen';
import { LudoScreen } from '../screens/games/LudoScreen';
import { MemoryMatchScreen } from '../screens/games/MemoryMatchScreen';
import { RockPaperScissorsScreen } from '../screens/games/RockPaperScissorsScreen';
import { TicTacToeScreen } from '../screens/games/TicTacToeScreen';
import { TruthOrDareScreen } from '../screens/games/TruthOrDareScreen';
import { WhoKnowsWhomScreen } from '../screens/games/WhoKnowsWhomScreen';
import { WouldYouRatherScreen } from '../screens/games/WouldYouRatherScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { MemoriesScreen } from '../screens/memories/MemoriesScreen';
import { OpenWhenLettersScreen } from '../screens/memories/OpenWhenLettersScreen';
import { NotificationsScreen } from '../screens/home/NotificationsScreen';
import { PairingScreen } from '../screens/pairing/PairingScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { BucketListScreen } from '../screens/together/BucketListScreen';
import { DailyQuestionsScreen } from '../screens/together/DailyQuestionsScreen';
import { TogetherHubScreen } from '../screens/together/TogetherHubScreen';
import { VirtualGiftsScreen } from '../screens/together/VirtualGiftsScreen';
import { setSessionExpiredHandler } from '../services/api';
import { startRealtime } from '../services/realtime';
import { loadCouple, PREVIEW_USER_ID, restoreSession } from '../services/session';
import { toast } from '../services/toast';
import { store } from '../store';
import { clearAuth, setCoupleId } from '../store/authSlice';
import { clearCouple } from '../store/coupleSlice';
import { useTheme } from '../theme/ThemeProvider';
import { navigationRef } from './navigationRef';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const SPLASH_MS = 1100;

function MainTabs() {
  return (
    <Tab.Navigator tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }} />
      <Tab.Screen name="Chat" component={ChatScreen} options={{ tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} /> }} />
      <Tab.Screen name="Play" component={GamesHubScreen} options={{ tabBarIcon: ({ color, size }) => <Gamepad2 color={color} size={size} /> }} />
      <Tab.Screen name="Together" component={TogetherHubScreen} options={{ tabBarIcon: ({ color, size }) => <Heart color={color} size={size} /> }} />
      <Tab.Screen name="Memories" component={MemoriesScreen} options={{ tabBarIcon: ({ color, size }) => <Camera color={color} size={size} /> }} />
    </Tab.Navigator>
  );
}

/** Restores the saved session, then keeps the couple and the live connection in step with whoever is signed in. */
function useSession() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((s) => s.auth.user?.id);
  const coupleId = useAppSelector((s) => s.couple.id ?? s.auth.user?.coupleId ?? null);
  const epoch = useAppSelector((s) => s.live.epoch);
  const isReal = Boolean(userId) && userId !== PREVIEW_USER_ID;
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      dispatch(clearAuth());
      toast('Please sign in again');
    });
    Promise.all([
      restoreSession(dispatch),
      AsyncStorage.getItem('onboarded').then((value) => setOnboarded(value === 'yes'), () => {}),
      new Promise<void>((resolve) => setTimeout(resolve, SPLASH_MS)),
    ]).finally(() => setReady(true));
  }, [dispatch]);

  useEffect(() => {
    if (!isReal || !userId) return;
    return startRealtime({
      userId,
      dispatch,
      partnerName: () => store.getState().couple.partner?.displayName ?? 'Your partner',
      wants: (what) => store.getState().auth.user?.preferences?.notifications?.[what] !== false,
      onPaired: () => {
        loadCouple(dispatch, userId).then((id) => dispatch(setCoupleId(id)), () => {});
      },
      onUnpaired: () => {
        dispatch(clearCouple());
        dispatch(setCoupleId(null));
      },
    });
  }, [dispatch, isReal, userId]);

  useEffect(() => {
    if (!isReal || !userId || !coupleId) return;
    loadCouple(dispatch, userId).then(
      (id) => {
        if (id) return;
        // The other person ended it while this phone was away.
        dispatch(clearCouple());
        dispatch(setCoupleId(null));
      },
      () => {},
    );
  }, [coupleId, dispatch, epoch, isReal, userId]);

  return {
    ready,
    isAuthenticated: Boolean(userId),
    coupleId,
    showOnboarding: !userId && !onboarded,
    finishOnboarding: () => {
      setOnboarded(true);
      AsyncStorage.setItem('onboarded', 'yes').catch(() => {});
    },
  };
}

export const RootNavigator: React.FC = () => {
  const { theme } = useTheme();
  const { ready, isAuthenticated, coupleId, showOnboarding, finishOnboarding } = useSession();
  useInviteLinks();
  const navigationTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: theme.isDark,
      colors: { ...DefaultTheme.colors, background: theme.colors.background, card: theme.colors.card, text: theme.colors.text },
    }),
    [theme],
  );

  if (!ready) return <SplashScreen />;
  if (showOnboarding) return <OnboardingScreen onDone={finishOnboarding} />;

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        ) : !coupleId ? (
          <Stack.Screen name="Pairing" component={PairingScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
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
            <Stack.Screen name="ConnectFour" component={ConnectFourScreen} />
            <Stack.Screen name="MemoryMatch" component={MemoryMatchScreen} />
            <Stack.Screen name="WhoKnowsWhom" component={WhoKnowsWhomScreen} />
            <Stack.Screen name="RockPaperScissors" component={RockPaperScissorsScreen} />
            <Stack.Screen name="DrawAndGuess" component={DrawAndGuessScreen} />
          </>
        )}
      </Stack.Navigator>
      <InviteLinkHost />
      <GiftHost />
      <GameInviteHost />
      <CallHost />
      <ToastHost />
    </NavigationContainer>
  );
};
