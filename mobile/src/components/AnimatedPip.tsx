import { Image, type ImageProps } from 'expo-image';
import React, { useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

export type PipAnimationVariant = 'float' | 'wave' | 'celebrate' | 'hop' | 'carry';

const PIP_WAVE = require('@/assets/images/pip-wave.png');
const PIP_CARRY = require('@/assets/images/pip-carry.png');
const PIP_CELEBRATE = require('@/assets/images/pip-celebrate.png');

interface AnimatedPipProps {
  source?: ImageProps['source'];
  size?: number;
  variant?: PipAnimationVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AnimatedPip({
  source,
  size = 112,
  variant = 'wave',
  style,
  accessibilityLabel = 'Pip mascot',
}: AnimatedPipProps) {
  const reducedMotion = useReducedMotion();
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const scale = useSharedValue(1);

  const resolvedSource =
    source ??
    (variant === 'carry'
      ? PIP_CARRY
      : variant === 'celebrate' || variant === 'hop'
        ? PIP_CELEBRATE
        : PIP_WAVE);

  useEffect(() => {
    if (reducedMotion) return;

    if (variant === 'carry') {
      // Smooth Duolingo-style walking bob in place
      translateY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 280, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      );
      rotate.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: 560, easing: Easing.inOut(Easing.ease) }),
          withTiming(2, { duration: 560, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      return;
    }

    if (variant === 'celebrate' || variant === 'hop') {
      const jumpHeight = variant === 'hop' ? -10 : -8;
      const dur = variant === 'hop' ? 420 : 560;
      translateY.value = withRepeat(
        withSequence(
          withTiming(jumpHeight, { duration: dur, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: dur, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      );
      scale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: dur, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: dur, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      return;
    }

    if (variant === 'wave') {
      translateY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      rotate.value = withRepeat(
        withSequence(
          withTiming(-2.5, { duration: 420, easing: Easing.inOut(Easing.ease) }),
          withTiming(2.5, { duration: 420, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      return;
    }

    translateY.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1050, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1050, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [reducedMotion, rotate, scale, translateY, variant]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View
      style={[{ width: size, height: size }, style, animatedStyle]}
      accessibilityLabel={accessibilityLabel}
    >
      <Image
        source={resolvedSource}
        style={{ width: size, height: size }}
        contentFit="contain"
      />
    </Animated.View>
  );
}
