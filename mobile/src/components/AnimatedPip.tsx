import React, { useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

export type PipAnimationVariant = 'float' | 'wave' | 'celebrate';

interface AnimatedPipProps {
  source: ImageProps['source'];
  size?: number;
  variant?: PipAnimationVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AnimatedPip({
  source,
  size = 112,
  variant = 'float',
  style,
  accessibilityLabel = 'Pip mascot',
}: AnimatedPipProps) {
  const reducedMotion = useReducedMotion();
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;

    if (variant === 'wave') {
      translateY.value = withRepeat(
        withSequence(
          withTiming(-6, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      rotate.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 320, easing: Easing.inOut(Easing.ease) }),
          withTiming(5, { duration: 320, easing: Easing.inOut(Easing.ease) }),
          withTiming(-3, { duration: 320, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 540, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      return;
    }

    if (variant === 'celebrate') {
      translateY.value = withRepeat(
        withSequence(
          withTiming(-10, { duration: 550, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 550, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      );
      scale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: 550, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 550, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      return;
    }

    translateY.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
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
        source={source}
        style={{ width: size, height: size }}
        contentFit="contain"
      />
    </Animated.View>
  );
}
