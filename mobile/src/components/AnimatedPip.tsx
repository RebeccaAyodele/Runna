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
 * Flat-vector Pip mascot built with native Views + Reanimated so it stays
 * razor-sharp at any DPI and can wave its arm independently.
 */
export function AnimatedPip({
  size = 112,
  variant = 'wave',
  style,
  accessibilityLabel = 'Pip mascot',
}: AnimatedPipProps) {
  const reducedMotion = useReducedMotion();
  const bodyX = useSharedValue(0);
  const bodyY = useSharedValue(0);
  const bodyTilt = useSharedValue(0);
  const armWave = useSharedValue(0);
  const shadowScale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;

    const bounceHeight =
      variant === 'hop'
        ? -13
        : variant === 'carry'
          ? -7
          : variant === 'celebrate'
            ? -8
            : -5;
    const bounceDur =
      variant === 'hop'
        ? 380
        : variant === 'carry'
          ? 360
          : variant === 'celebrate'
            ? 600
            : 950;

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

    if (variant === 'hop' || variant === 'carry') {
      const tiltDeg = variant === 'hop' ? 5 : 3;
      bodyTilt.value = withRepeat(
        withSequence(
          withTiming(-tiltDeg, { duration: bounceDur, easing: Easing.inOut(Easing.ease) }),
          withTiming(tiltDeg, { duration: bounceDur, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    }

    if (variant === 'carry') {
      bodyX.value = withRepeat(
        withSequence(
          withTiming(8, { duration: 900, easing: Easing.inOut(Easing.ease) }),
          withTiming(-8, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    }

    shadowScale.value = withRepeat(
      withSequence(
        withTiming(variant === 'hop' ? 0.72 : 0.88, {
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
  }, [armWave, bodyTilt, bodyX, bodyY, reducedMotion, shadowScale, variant]);

  const bodyAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: bodyX.value },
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

  const shadowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shadowScale.value }],
  }));

  const s = size / 140;

  return (
    <View
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}
      accessibilityLabel={accessibilityLabel}
    >
      {/* Ground shadow */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            bottom: 4 * s,
            width: 82 * s,
            height: 12 * s,
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.13)',
          },
          shadowAnimatedStyle,
        ]}
      />

      {/* Animated character body */}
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
        {/* Waving left arm */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              left: 11 * s,
              top: 32 * s,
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
              height: 34 * s,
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

        {/* Right arm on hip */}
        <View
          style={{
            position: 'absolute',
            right: 12 * s,
            top: 62 * s,
            width: 20 * s,
            height: 26 * s,
            borderRadius: 12 * s,
            borderWidth: 9 * s,
            borderLeftWidth: 0,
            borderColor: '#0369A1',
          }}
        />

        {/* Legs */}
        <View
          style={{
            position: 'absolute',
            bottom: 18 * s,
            left: 47 * s,
            width: 11 * s,
            height: 18 * s,
            borderRadius: 5 * s,
            backgroundColor: '#0369A1',
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: 18 * s,
            right: 47 * s,
            width: 11 * s,
            height: 18 * s,
            borderRadius: 5 * s,
            backgroundColor: '#0369A1',
          }}
        />

        {/* Coral sneakers with white soles */}
        <View
          style={{
            position: 'absolute',
            bottom: 9 * s,
            left: 41 * s,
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
        <View
          style={{
            position: 'absolute',
            bottom: 9 * s,
            right: 41 * s,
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

        {/* Rounded-square parcel torso */}
        <View
          style={{
            position: 'absolute',
            top: 26 * s,
            width: 78 * s,
            height: 80 * s,
            borderRadius: 24 * s,
            backgroundColor: '#0284C7',
            borderWidth: 2.5 * s,
            borderColor: '#0369A1',
            alignItems: 'center',
          }}
        >
          {/* Top aqua sheen */}
          <View
            style={{
              marginTop: 5 * s,
              width: 44 * s,
              height: 7 * s,
              borderRadius: 999,
              backgroundColor: 'rgba(56, 189, 248, 0.55)',
            }}
          />

          {/* White face visor */}
          <View
            style={{
              marginTop: 5 * s,
              width: 54 * s,
              height: 36 * s,
              borderRadius: 15 * s,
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

          {/* Marigold Yellow lightning badge */}
          <View
            style={{
              marginTop: 4 * s,
              width: 21 * s,
              height: 21 * s,
              borderRadius: 999,
              backgroundColor: '#FFC107',
              borderWidth: 1.8 * s,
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
            top: 12 * s,
            width: 70 * s,
            height: 20 * s,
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
            top: 23 * s,
            right: 17 * s,
            width: 30 * s,
            height: 8.5 * s,
            borderRadius: 999,
            backgroundColor: '#E14E2E',
          }}
        />

        {variant === 'carry' ? (
          <>
            {/* Messenger bag strap + pouch */}
            <View
              style={{
                position: 'absolute',
                top: 48 * s,
                left: 34 * s,
                width: 66 * s,
                height: 5 * s,
                borderRadius: 3 * s,
                backgroundColor: '#1E293B',
                transform: [{ rotate: '28deg' }],
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: 72 * s,
                right: 12 * s,
                width: 24 * s,
                height: 24 * s,
                borderRadius: 7 * s,
                backgroundColor: '#0369A1',
                borderWidth: 2 * s,
                borderColor: '#1E293B',
              }}
            >
              <View
                style={{
                  height: 8 * s,
                  backgroundColor: '#38BDF8',
                  borderTopLeftRadius: 4 * s,
                  borderTopRightRadius: 4 * s,
                }}
              />
            </View>

            {/* Stacked book held on the left */}
            <View
              style={{
                position: 'absolute',
                top: 56 * s,
                left: 4 * s,
                width: 24 * s,
                height: 28 * s,
                borderRadius: 5 * s,
                backgroundColor: '#FF6B4A',
                borderWidth: 2 * s,
                borderColor: '#1E293B',
                transform: [{ rotate: '-10deg' }],
                justifyContent: 'center',
                paddingHorizontal: 3 * s,
              }}
            >
              <View
                style={{
                  height: 4 * s,
                  borderRadius: 2 * s,
                  backgroundColor: '#FFFFFF',
                }}
              />
            </View>
          </>
        ) : null}
      </Animated.View>
    </View>
  );
}
