import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { RunnaColors, RunnaRadii, RunnaSpacing } from '@/constants/theme';

export function SkeletonBlock({
  height = 16,
  width = '100%',
  borderRadius = 10,
  style,
}: {
  height?: number;
  width?: number | `${number}%`;
  borderRadius?: number;
  style?: ViewStyle;
}) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 650 }),
        withTiming(0.45, { duration: 650 })
      ),
      -1,
      false
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.block,
        { height, width, borderRadius },
        animStyle,
        style,
      ]}
    />
  );
}

export function FeedSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.tile}>
          <View style={styles.topRow}>
            <SkeletonBlock height={18} width="68%" />
            <SkeletonBlock height={26} width={68} borderRadius={999} />
          </View>
          <SkeletonBlock height={14} width="52%" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: '#E2EBF3',
  },
  list: {
    gap: RunnaSpacing.md,
  },
  tile: {
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.lg,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
});
