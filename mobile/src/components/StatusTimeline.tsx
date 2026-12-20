import { Check, CircleAlert } from 'lucide-react-native';
import { Fragment, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { RunnaColors, RunnaFonts } from '@/constants/theme';
import type { TaskDto } from '@/types/api';
import { STATUS_META, TASK_STAGES } from '@/utils/task-status';

function ActiveStagePulse() {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (reducedMotion) return;
    scale.value = withRepeat(
      withSequence(
        withTiming(1.65, { duration: 950, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 0 }),
      ),
      -1,
      false,
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 950, easing: Easing.out(Easing.quad) }),
        withTiming(0.45, { duration: 0 }),
      ),
      -1,
      false,
    );
  }, [opacity, reducedMotion, scale]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.activeDotWrap}>
      <Animated.View style={[styles.pulseRing, pulseStyle]} />
      <View style={[styles.dot, styles.dotCurrent]} />
    </View>
  );
}

export function StatusTimeline({ task }: { task: TaskDto }) {
  const activeIndex = TASK_STAGES.indexOf(task.status);
  const isOffTrack = activeIndex === -1;

  if (isOffTrack) {
    const meta = STATUS_META[task.status];
    return (
      <View style={styles.offTrackRow}>
        <CircleAlert size={18} color={RunnaColors.danger} />
        <View style={styles.offTrackTextWrap}>
          <Text style={styles.offTrackTitle}>{meta.label}</Text>
          <Text style={styles.offTrackHint}>{meta.hint}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.stepperRow}>
      {TASK_STAGES.map((stage, index) => {
        const isDone = index < activeIndex;
        const isCurrent = index === activeIndex;
        const reached = index <= activeIndex;
        const isLast = index === TASK_STAGES.length - 1;
        const meta = STATUS_META[stage];

        return (
          <Fragment key={stage}>
            <View style={styles.stepCol}>
              {isDone ? (
                <View style={[styles.dot, styles.dotDone]}>
                  <Check size={10} color="#FFFFFF" strokeWidth={3} />
                </View>
              ) : isCurrent ? (
                <ActiveStagePulse />
              ) : (
                <View style={[styles.dot, styles.dotPending]} />
              )}
              <Text
                style={[
                  styles.stepLabel,
                  reached ? styles.stepLabelReached : styles.stepLabelPending,
                ]}
              >
                {meta.shortLabel}
              </Text>
            </View>
            {!isLast ? (
              <View
                style={[
                  styles.connector,
                  index < activeIndex && styles.connectorReached,
                ]}
              />
            ) : null}
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepCol: {
    alignItems: 'center',
    gap: 6,
  },
  activeDotWrap: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: RunnaColors.aqua,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: RunnaColors.sky,
  },
  dotCurrent: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: RunnaColors.sky,
    borderWidth: 2.5,
    borderColor: '#E0F2FE',
  },
  dotPending: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginVertical: 3,
    backgroundColor: '#DDE7F0',
  },
  stepLabel: {
    fontSize: 11,
  },
  stepLabelReached: {
    fontFamily: RunnaFonts.bodyBold,
    color: RunnaColors.sky,
  },
  stepLabelPending: {
    fontFamily: RunnaFonts.bodyMedium,
    color: RunnaColors.muted,
  },
  connector: {
    flex: 1,
    height: 2,
    backgroundColor: '#E5EEF5',
    marginBottom: 20,
    marginHorizontal: 4,
  },
  connectorReached: {
    backgroundColor: RunnaColors.sky,
  },
  offTrackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  offTrackTextWrap: {
    flex: 1,
    gap: 2,
  },
  offTrackTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14,
    color: RunnaColors.danger,
  },
  offTrackHint: {
    fontFamily: RunnaFonts.body,
    fontSize: 12.5,
    color: RunnaColors.slate,
  },
});
