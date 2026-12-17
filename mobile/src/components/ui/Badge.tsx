import { StyleSheet, Text, View } from 'react-native';

import { RunnaFonts, RunnaRadii } from '@/constants/theme';
import type { TaskStatus } from '@/types/api';
import { STATUS_META, TONE_COLORS } from '@/utils/task-status';

export function StatusBadge({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status];
  const tone = TONE_COLORS[meta.tone];

  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <View style={[styles.dot, { backgroundColor: tone.dot }]} />
      <Text style={[styles.label, { color: tone.text }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RunnaRadii.full,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12,
  },
});
