import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { interpolate, interpolateColor, SharedValue, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useAppSelector } from '../../hooks/useAppStore';
import { TAB_BAR_HEIGHT, useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows } from '../../theme/tokens';

const PADDING = 7;

const Tab: React.FC<{
  label: string;
  index: number;
  focused: boolean;
  position: SharedValue<number>;
  badge: boolean;
  icon?: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
  onPress: () => void;
}> = ({ label, index, focused, position, badge, icon, onPress }) => {
  const { theme } = useTheme();
  const { violetInk, textSecondary } = theme.colors;
  // Icon lift and label colour follow the sliding highlight rather than snapping with the route.
  const iconStyle = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(position.value - index));
    return { transform: [{ translateY: interpolate(near, [0, 1], [0, -1]) }, { scale: interpolate(near, [0, 1], [1, 1.1]) }] };
  });
  const labelStyle = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(position.value - index));
    return { color: interpolateColor(near, [0, 1], [textSecondary, violetInk]) };
  });
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityLabel={badge ? `${label}, new` : label} accessibilityState={{ selected: focused }} style={styles.tab}>
      <Animated.View style={iconStyle}>
        {icon?.({ focused, color: focused ? violetInk : textSecondary, size: 21 })}
        {badge && <View style={[styles.badge, { backgroundColor: theme.colors.primary, borderColor: theme.colors.card }]} />}
      </Animated.View>
      <Animated.Text style={[styles.label, { fontWeight: focused ? '700' : '500' }, labelStyle]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {label}
      </Animated.Text>
    </Pressable>
  );
};

export const FloatingTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { theme } = useTheme();
  const { gutter, tabBarBottom, maxContentWidth } = useLayout();
  const myId = useAppSelector((s) => s.auth.user?.id);
  const games = useAppSelector((s) => s.live.state?.games);
  const [width, setWidth] = useState(0);
  const [typing, setTyping] = useState(false);
  const slot = width / state.routes.length;
  const position = useSharedValue(state.index);

  useEffect(() => {
    position.value = withSpring(state.index, { damping: 17, stiffness: 190, mass: 0.8 });
  }, [position, state.index]);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const highlight = useAnimatedStyle(() => ({ transform: [{ translateX: position.value * slot }] }));
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: withTiming(typing ? 140 : 0, { duration: 180 }) }] }));

  /** A game is waiting for you: an invitation, or your turn. */
  const gameWaiting = Boolean(
    games?.some((game) => (game.status === 'pending' ? game.invitedBy !== myId : myId && game.waitingOn.includes(myId))),
  );

  return (
    <Animated.View
      pointerEvents={typing ? 'none' : 'box-none'}
      style={[styles.wrapper, { bottom: tabBarBottom, paddingHorizontal: gutter }, drop]}
    >
      <View style={[styles.bar, Shadows.soft, { maxWidth: maxContentWidth - gutter * 2, backgroundColor: theme.colors.card }]}>
        <View style={styles.row} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {slot > 0 && <Animated.View style={[styles.highlight, { width: slot, backgroundColor: theme.colors.violetTint }, highlight]} />}
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            return (
              <Tab
                key={route.key}
                label={route.name}
                index={index}
                focused={focused}
                position={position}
                badge={route.name === 'Play' && gameWaiting && !focused}
                icon={descriptors[route.key].options.tabBarIcon}
                onPress={() => {
                  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (focused || event.defaultPrevented) return;
                  haptic('select');
                  navigation.navigate(route.name);
                }}
              />
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: { width: '100%', height: TAB_BAR_HEIGHT, borderRadius: Radii.pill, padding: PADDING },
  row: { flex: 1, flexDirection: 'row' },
  highlight: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: Radii.pill },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11 },
  badge: { position: 'absolute', top: -3, right: -5, width: 11, height: 11, borderRadius: 6, borderWidth: 2 },
});
