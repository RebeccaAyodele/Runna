import { Zap } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import type { ImageProps } from 'expo-image';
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

interface AnimatedPipProps {
  source?: ImageProps['source'];
  size?: number;
  variant?: PipAnimationVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Flat-vector Pip mascot built with native Views + Reanimated.
 * Proportions match the signature flat-vector Pip reference, with a
 * Duolingo-style alternating-step walk for `variant="carry"`.
 */
export function AnimatedPip({
  size = 112,
  variant = 'wave',
  style,
  accessibilityLabel = 'Pip mascot',
}: AnimatedPipProps) {
  const reducedMotion = useReducedMotion();
  const bodyY = useSharedValue(0);
  const bodyTilt = useSharedValue(0);
  const armWave = useSharedValue(0);
  const leftStepY = useSharedValue(0);
  const rightStepY = useSharedValue(0);
  const shadowScale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;

    if (variant === 'carry') {
      // Smooth Duolingo-style walking in place: alternating left & right feet
      const stepDur = 240;
      leftStepY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: stepDur, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: stepDur, easing: Easing.in(Easing.quad) }),
          withTiming(0, { duration: stepDur * 2 }),
        ),
        -1,
        false,
      );
      rightStepY.value = withRepeat(
        withSequence(
          withTiming(0, { duration: stepDur * 2 }),
          withTiming(-5, { duration: stepDur, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: stepDur, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      );
      bodyY.value = withRepeat(
        withSequence(
          withTiming(-2.5, { duration: stepDur, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: stepDur, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      bodyTilt.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: stepDur * 2, easing: Easing.inOut(Easing.ease) }),
          withTiming(2, { duration: stepDur * 2, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
      return;
    }

    const bounceHeight =
      variant === 'hop' ? -11 : variant === 'celebrate' ? -7 : -4;
    const bounceDur =
      variant === 'hop' ? 380 : variant === 'celebrate' ? 600 : 950;

    bodyY.value = withRepeat(
      withSequence(
        withTiming(bounceHeight, {
          duration: bounceDur,
          easing: Easing.out(Easing.quad),
        }),
        withTiming(0, {
          duration: bounceDur,
          easing: Easing.in(Easing.quad),
        }),
      ),
      -1,
      false,
    );

    if (variant === 'hop') {
      bodyTilt.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: bounceDur, easing: Easing.inOut(Easing.ease) }),
          withTiming(4, { duration: bounceDur, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    }

    shadowScale.value = withRepeat(
      withSequence(
        withTiming(variant === 'hop' ? 0.76 : 0.9, {
          duration: bounceDur,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: bounceDur,
          easing: Easing.inOut(Easing.ease),
        }),
      ),
      -1,
      false,
    );

    if (variant === 'wave' || variant === 'celebrate' || variant === 'hop') {
      armWave.value = withRepeat(
        withSequence(
          withTiming(-14, { duration: 280, easing: Easing.inOut(Easing.ease) }),
          withTiming(14, { duration: 280, easing: Easing.inOut(Easing.ease) }),
          withTiming(-10, { duration: 260, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    }
  }, [armWave, bodyTilt, bodyY, leftStepY, reducedMotion, rightStepY, shadowScale, variant]);

  const bodyAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bodyY.value },
      { rotate: `${bodyTilt.value}deg` },
    ],
  }));

  const armAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: size * 0.12 },
      { rotate: `${armWave.value}deg` },
      { translateY: -size * 0.12 },
    ],
  }));

  const leftFootStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: leftStepY.value }],
  }));

  const rightFootStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rightStepY.value }],
  }));

  const shadowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shadowScale.value }],
  }));

  const s = size / 140;

  return (
    <View
      style={[
        { width: size, height: size, alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
      accessibilityLabel={accessibilityLabel}
    >
      {/* Ground shadow */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            bottom: 5 * s,
            width: 78 * s,
            height: 11 * s,
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.12)',
          },
          shadowAnimatedStyle,
        ]}
      />

      {/* Animated character */}
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            alignItems: 'center',
          },
          bodyAnimatedStyle,
        ]}
      >
        {/* Backpack behind torso (carry mode) */}
        {variant === 'carry' ? (
          <View
            style={{
              position: 'absolute',
              top: 42 * s,
              right: 12 * s,
              width: 24 * s,
              height: 44 * s,
              borderRadius: 12 * s,
              backgroundColor: '#1E293B',
              borderWidth: 2 * s,
              borderColor: '#0F172A',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingBottom: 6 * s,
            }}
          >
            <View
              style={{
                width: 14 * s,
                height: 14 * s,
                borderRadius: 5 * s,
                backgroundColor: '#38BDF8',
              }}
            />
          </View>
        ) : null}

        {/* Left arm: waving OR hugging stacked books */}
        {variant === 'carry' ? (
          <>
            {/* Stacked books held neatly under left arm (matching orbital Pip) */}
            <View
              style={{
                position: 'absolute',
                left: 8 * s,
                top: 56 * s,
                width: 25 * s,
                height: 29 * s,
                borderRadius: 5 * s,
                backgroundColor: '#FF6B4A',
                borderWidth: 2 * s,
                borderColor: '#0369A1',
                transform: [{ rotate: '-10deg' }],
                justifyContent: 'space-evenly',
                paddingHorizontal: 3 * s,
              }}
            >
              <View style={{ height: 3.5 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF' }} />
              <View style={{ height: 3.5 * s, borderRadius: 2 * s, backgroundColor: '#38BDF8' }} />
            </View>
            {/* Left arm hugging the books */}
            <View
              style={{
                position: 'absolute',
                left: 16 * s,
                top: 66 * s,
                width: 20 * s,
                height: 11 * s,
                borderRadius: 6 * s,
                backgroundColor: '#0369A1',
                transform: [{ rotate: '12deg' }],
              }}
            />
          </>
        ) : (
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: 10 * s,
                top: 34 * s,
                width: 24 * s,
                height: 44 * s,
                alignItems: 'center',
              },
              armAnimatedStyle,
            ]}
          >
            <View
              style={{
                position: 'absolute',
                left: 4 * s,
                top: 8 * s,
                width: 14 * s,
                height: 33 * s,
                borderRadius: 8 * s,
                backgroundColor: '#0369A1',
                transform: [{ rotate: '-20deg' }],
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 15 * s,
                height: 15 * s,
                borderRadius: 999,
                backgroundColor: '#38BDF8',
              }}
            />
          </Animated.View>
        )}

        {/* Right arm on hip */}
        <View
          style={{
            position: 'absolute',
            right: 12 * s,
            top: 62 * s,
            width: 20 * s,
            height: 25 * s,
            borderRadius: 12 * s,
            borderWidth: 8.5 * s,
            borderLeftWidth: 0,
            borderColor: '#0369A1',
          }}
        />

        {/* Left leg + sneaker */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: 9 * s,
              left: 40 * s,
              width: 24 * s,
              height: 24 * s,
              alignItems: 'center',
            },
            leftFootStyle,
          ]}
        >
          <View
            style={{
              width: 11 * s,
              height: 14 * s,
              borderRadius: 4 * s,
              backgroundColor: '#0369A1',
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              width: 23 * s,
              height: 12 * s,
              borderRadius: 6 * s,
              backgroundColor: '#FF6B4A',
              overflow: 'hidden',
              justifyContent: 'flex-end',
            }}
          >
            <View style={{ height: 2.5 * s, backgroundColor: '#FFFFFF' }} />
          </View>
        </Animated.View>

        {/* Right leg + sneaker */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: 9 * s,
              right: 40 * s,
              width: 24 * s,
              height: 24 * s,
              alignItems: 'center',
            },
            rightFootStyle,
          ]}
        >
          <View
            style={{
              width: 11 * s,
              height: 14 * s,
              borderRadius: 4 * s,
              backgroundColor: '#0369A1',
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              width: 23 * s,
              height: 12 * s,
              borderRadius: 6 * s,
              backgroundColor: '#FF6B4A',
              overflow: 'hidden',
              justifyContent: 'flex-end',
            }}
          >
            <View style={{ height: 2.5 * s, backgroundColor: '#FFFFFF' }} />
          </View>
        </Animated.View>

        {/* Squircle body matching the flat-vector Pip reference */}
        <View
          style={{
            position: 'absolute',
            top: 28 * s,
            width: 84 * s,
            height: 75 * s,
            borderRadius: 28 * s,
            backgroundColor: '#0284C7',
            borderWidth: 5 * s,
            borderColor: '#0369A1',
            alignItems: 'center',
          }}
        >
          {/* Top aqua highlight */}
          <View
            style={{
              marginTop: 3 * s,
              width: 44 * s,
              height: 5.5 * s,
              borderRadius: 999,
              backgroundColor: 'rgba(56, 189, 248, 0.55)',
            }}
          />

          {/* White face visor */}
          <View
            style={{
              marginTop: 4 * s,
              width: 55 * s,
              height: 36 * s,
              borderRadius: 17 * s,
              backgroundColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Eyes */}
            <View
              style={{
                flexDirection: 'row',
                gap: 14 * s,
                marginTop: -2 * s,
              }}
            >
              <View
                style={{
                  width: 9 * s,
                  height: 9 * s,
                  borderRadius: 999,
                  backgroundColor: '#191D2B',
                }}
              >
                <View
                  style={{
                    position: 'absolute',
                    top: 1.8 * s,
                    left: 1.8 * s,
                    width: 3 * s,
                    height: 3 * s,
                    borderRadius: 999,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              </View>
              <View
                style={{
                  width: 9 * s,
                  height: 9 * s,
                  borderRadius: 999,
                  backgroundColor: '#191D2B',
                }}
              >
                <View
                  style={{
                    position: 'absolute',
                    top: 1.8 * s,
                    left: 1.8 * s,
                    width: 3 * s,
                    height: 3 * s,
                    borderRadius: 999,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              </View>
            </View>

            {/* Cheeks + Smile row */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: 40 * s,
                marginTop: 1 * s,
              }}
            >
              <View
                style={{
                  width: 7 * s,
                  height: 4.5 * s,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 107, 74, 0.45)',
                }}
              />
              <View
                style={{
                  width: 14 * s,
                  height: 8 * s,
                  borderBottomWidth: 2.5 * s,
                  borderColor: '#191D2B',
                  borderBottomLeftRadius: 8 * s,
                  borderBottomRightRadius: 8 * s,
                  marginTop: -3 * s,
                }}
              />
              <View
                style={{
                  width: 7 * s,
                  height: 4.5 * s,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 107, 74, 0.45)',
                }}
              />
            </View>
          </View>

          {/* Marigold Yellow lightning badge overlapping visor bottom */}
          <View
            style={{
              marginTop: -6 * s,
              width: 21 * s,
              height: 21 * s,
              borderRadius: 999,
              backgroundColor: '#FFC107',
              borderWidth: 1.6 * s,
              borderColor: '#D97706',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Zap
              size={11 * s}
              color="#191D2B"
              fill="#191D2B"
              strokeWidth={1.5}
            />
          </View>
        </View>

        {/* Coral backwards cap */}
        <View
          style={{
            position: 'absolute',
            top: 15 * s,
            width: 68 * s,
            height: 18 * s,
            borderTopLeftRadius: 36 * s,
            borderTopRightRadius: 36 * s,
            borderBottomLeftRadius: 6 * s,
            borderBottomRightRadius: 6 * s,
            backgroundColor: '#FF6B4A',
          }}
        />
        {/* Cap brim pointing right */}
        <View
          style={{
            position: 'absolute',
            top: 24 * s,
            right: 17 * s,
            width: 29 * s,
            height: 8 * s,
            borderRadius: 999,
            backgroundColor: '#E14E2E',
          }}
        />
      </Animated.View>
    </View>
  );
}
