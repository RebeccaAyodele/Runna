import { CircleAlert } from 'lucide-react-native';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import type { TaskDto } from '@/types/api';
import { STATUS_META, TASK_STAGES } from '@/utils/task-status';

export function StatusTimeline({ task }: { task: TaskDto }) {
  const activeIndex = TASK_STAGES.indexOf(task.status);
  const isOffTrack = activeIndex === -1;

  if (isOffTrack) {
    const meta = STATUS_META[task.status];
    return (
      <View style={styles.offTrackBanner}>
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
        const reached = index <= activeIndex;
        const isLast = index === TASK_STAGES.length - 1;
        const meta = STATUS_META[stage];

        return (
          <Fragment key={stage}>
            <View style={styles.stepCol}>
              <View
                style={[
                  styles.dot,
                  reached ? styles.dotReached : styles.dotPending,
                ]}
              />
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
    gap: 5,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotReached: {
    backgroundColor: RunnaColors.aqua,
  },
  dotPending: {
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
    marginBottom: 18,
    marginHorizontal: 4,
  },
  connectorReached: {
    backgroundColor: RunnaColors.aqua,
  },
  offTrackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.sm,
    backgroundColor: RunnaColors.dangerSoft,
    borderWidth: 1,
    borderColor: RunnaColors.danger,
    borderRadius: RunnaRadii.md,
    padding: RunnaSpacing.md,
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
    fontSize: 13,
    color: RunnaColors.slate,
  },
});
