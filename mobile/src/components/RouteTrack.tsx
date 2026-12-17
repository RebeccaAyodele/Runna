import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { RunnaColors } from '@/constants/theme';

interface RouteTrackProps {
  /** 'onHero' for Cerulean Sky headers; 'onLight' for white cards */
  variant?: 'onHero' | 'onLight';
  animated?: boolean;
  style?: ViewStyle;
}

const DASH_COUNT = 28;
const DASH_UNIT = 13; // 7px dash + 6px gap

export function RouteTrack({
  variant = 'onHero',
  animated = true,
  style,
}: RouteTrackProps) {
  const reducedMotion = useReducedMotion();
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!animated || reducedMotion) {
      offset.value = 0;
      return;
    }
    offset.value = withRepeat(
      withTiming(-DASH_UNIT, {
        duration: 900,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [animated, reducedMotion, offset]);

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  const dashColor =
    variant === 'onHero' ? 'rgba(125, 211, 252, 0.85)' : RunnaColors.aqua;
  const endRingColor = variant === 'onHero' ? '#FFFFFF' : RunnaColors.sky;

  return (
    <View style={[styles.container, style]}>
      <View style={styles.originDot} />
      <View style={styles.trackClip}>
        <Animated.View style={[styles.dashesRow, trackStyle]}>
          {Array.from({ length: DASH_COUNT }).map((_, i) => (
            <View
              key={i}
              style={[styles.dash, { backgroundColor: dashColor }]}
            />
          ))}
        </Animated.View>
      </View>
      <View
        style={[
          styles.destRing,
          {
            borderColor: endRingColor,
            backgroundColor: variant === 'onLight' ? RunnaColors.sky : 'transparent',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 14,
    gap: 6,
  },
  originDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: RunnaColors.yellow,
  },
  trackClip: {
    flex: 1,
    height: 4,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  dashesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dash: {
    width: 7,
    height: 2.2,
    borderRadius: 2,
  },
  destRing: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    borderWidth: 2.2,
  },
});
