import { Clock, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { StatusBadge } from '@/components/ui/Badge';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaShadows,
  RunnaSpacing,
} from '@/constants/theme';
import type { TaskDto } from '@/types/api';
import {
  formatDeadline,
  formatNaira,
  formatRelativeTime,
} from '@/utils/format';

interface TaskCardProps {
  task: TaskDto;
  onPress: () => void;
  showStatus?: boolean;
}

export function TaskCard({ task, onPress, showStatus = false }: TaskCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={2}>
          {task.title}
        </Text>
        <View style={styles.pricePill}>
          <Text style={styles.priceText}>{formatNaira(task.totalPrice)}</Text>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {task.description}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MapPin size={14} color={RunnaColors.blue} />
          <Text style={styles.metaText} numberOfLines={1}>
            {task.locationName}
          </Text>
        </View>

        {task.deadlineAt ? (
          <View style={styles.metaItem}>
            <Clock size={14} color={RunnaColors.coral} />
            <Text style={styles.metaText}>{formatDeadline(task.deadlineAt)}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.posterRow}>
          <Avatar name={task.poster.fullName} uri={task.poster.avatarUrl} size={26} />
          <Text style={styles.posterName} numberOfLines={1}>
            {task.poster.fullName}
          </Text>
          <Text style={styles.timeText}>· {formatRelativeTime(task.createdAt)}</Text>
        </View>

        {showStatus ? <StatusBadge status={task.status} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.lg,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    padding: RunnaSpacing.lg,
    gap: RunnaSpacing.sm + 2,
    ...RunnaShadows.card,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: RunnaSpacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: RunnaFonts.heading,
    fontSize: 17,
    color: RunnaColors.ink,
    lineHeight: 22,
  },
  pricePill: {
    backgroundColor: RunnaColors.coralSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RunnaRadii.full,
  },
  priceText: {
    fontFamily: RunnaFonts.heading,
    fontSize: 14,
    color: RunnaColors.coral,
  },
  description: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.slate,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: RunnaSpacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '65%',
  },
  metaText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    color: RunnaColors.slate,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: RunnaSpacing.xs,
    borderTopWidth: 1,
    borderTopColor: RunnaColors.outline,
    gap: RunnaSpacing.sm,
  },
  posterRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  posterName: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.ink,
    flexShrink: 1,
  },
  timeText: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
});
