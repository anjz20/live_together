import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Shadows } from '../../theme/tokens';
import { HeartShape } from '../ui/Hearts';

const Beat: React.FC<{ index: number }> = ({ index }) => {
  const { theme } = useTheme();
  const beat = useSharedValue(0);
  useEffect(() => {
    beat.value = withDelay(index * 150, withRepeat(withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 460 })), -1));
    return () => cancelAnimation(beat);
  }, [beat, index]);
  const style = useAnimatedStyle(() => ({ opacity: 0.4 + beat.value * 0.6, transform: [{ translateY: -beat.value * 3 }] }));
  return (
    <Animated.View style={style}>
      <HeartShape size={11} color={theme.colors.primary} />
    </Animated.View>
  );
};

/** Three small hearts while the partner is writing. */
export const TypingBubble: React.FC<{ name: string }> = ({ name }) => {
  const styles = useStyles();
  return (
    <Animated.View entering={FadeInDown.duration(180)} exiting={FadeOut.duration(120)} accessibilityLiveRegion="polite" accessibilityLabel={`${name} is typing`}>
      <View style={styles.bubble}>
        {[0, 1, 2].map((index) => (
          <Beat key={index} index={index} />
        ))}
      </View>
    </Animated.View>
  );
};

const useStyles = createStyles((theme) => ({
  bubble: { alignSelf: 'flex-start', flexDirection: 'row', gap: 6, marginVertical: 6, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 21, borderBottomLeftRadius: 6, backgroundColor: theme.colors.card, ...Shadows.card },
}));
