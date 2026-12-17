import { Check, CircleAlert } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import type { TaskDto, TaskStatus } from '@/types/api';
import { formatDateTime } from '@/utils/format';
import { STATUS_META, TASK_STAGES } from '@/utils/task-status';

function getStageTimestamp(task: TaskDto, stage: TaskStatus): string | null {
  switch (stage) {
    case 'open':
      return task.createdAt;
    case 'claimed':
      return task.claimedAt;
    case 'in_progress':
      return null;
    case 'completed':
      return task.completedAt;
    case 'confirmed':
      return task.confirmedAt;
    default:
      return null;
  }
}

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
    <View style={styles.container}>
      {TASK_STAGES.map((stage, index) => {
        const isDone = index < activeIndex || task.status === 'confirmed';
        const isCurrent = index === activeIndex && task.status !== 'confirmed';
        const isLast = index === TASK_STAGES.length - 1;
        const timestamp = getStageTimestamp(task, stage);
        const meta = STATUS_META[stage];

        return (
          <View key={stage} style={styles.row}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.dot,
                  isDone && styles.dotDone,
                  isCurrent && styles.dotCurrent,
                ]}
              >
                {isDone ? <Check size={12} color="#ffffff" strokeWidth={3} /> : null}
              </View>
              {!isLast ? (
                <View style={[styles.line, isDone && styles.lineDone]} />
              ) : null}
            </View>

            <View style={[styles.content, !isLast && styles.contentSpaced]}>
              <View style={styles.labelRow}>
                <Text
                  style={[
                    styles.label,
                    (isDone || isCurrent) && styles.labelActive,
                  ]}
                >
                  {meta.label}
                </Text>
                {timestamp && (isDone || isCurrent) ? (
                  <Text style={styles.time}>{formatDateTime(timestamp)}</Text>
                ) : null}
              </View>
              {isCurrent ? (
                <Text style={styles.hint}>{meta.hint}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: RunnaSpacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: RunnaSpacing.md,
  },
  rail: {
    alignItems: 'center',
    width: 22,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: RunnaColors.outlineStrong,
    backgroundColor: RunnaColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: RunnaColors.success,
    borderColor: RunnaColors.success,
  },
  dotCurrent: {
    borderColor: RunnaColors.coral,
    borderWidth: 3,
    backgroundColor: RunnaColors.coralSoft,
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 18,
    backgroundColor: RunnaColors.outline,
    marginVertical: 2,
  },
  lineDone: {
    backgroundColor: RunnaColors.success,
  },
  content: {
    flex: 1,
    paddingBottom: 2,
  },
  contentSpaced: {
    paddingBottom: RunnaSpacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: RunnaSpacing.sm,
  },
  label: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 14,
    color: RunnaColors.muted,
  },
  labelActive: {
    fontFamily: RunnaFonts.bodySemiBold,
    color: RunnaColors.ink,
  },
  time: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
  hint: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.coral,
    marginTop: 2,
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
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14,
    color: RunnaColors.danger,
  },
  offTrackHint: {
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: RunnaColors.slate,
  },
});
