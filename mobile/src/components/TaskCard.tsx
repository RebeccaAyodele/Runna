import { Clock, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { StatusBadge } from '@/components/ui/Badge';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaShadows,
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
  index?: number;
}

export function isTaskUrgent(deadlineAt: string | null): boolean {
  if (!deadlineAt) return false;
  const due = new Date(deadlineAt).getTime();
  if (Number.isNaN(due)) return false;
  const diffMs = due - Date.now();
  return diffMs > 0 && diffMs <= 2 * 60 * 60 * 1000;
}

export function TaskCard({
  task,
  onPress,
  showStatus = false,
  index = 0,
}: TaskCardProps) {
  const urgent = isTaskUrgent(task.deadlineAt);
  const topPay = task.totalPrice >= 1500;

  return (
    <Animated.View
      entering={FadeInDown.duration(260).delay(Math.min(index, 6) * 45)}
    >
      <Pressable
        onPress={onPress}
        android_ripple={{ color: 'rgba(2, 132, 199, 0.08)' }}
        style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
        accessibilityRole="button"
      >
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={2}>
          {task.title}
        </Text>
        <View
          style={[
            styles.pricePill,
            topPay ? styles.pricePillWarm : styles.pricePillSky,
          ]}
        >
          <Text
            style={[
              styles.priceText,
              topPay ? styles.priceTextWarm : styles.priceTextSky,
            ]}
          >
            {formatNaira(task.totalPrice)}
          </Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.locationWrap}>
          <MapPin size={14} color={RunnaColors.sky} />
          <Text style={styles.locationText} numberOfLines={1}>
            {task.locationName}
          </Text>
        </View>

        {showStatus ? (
          <StatusBadge status={task.status} />
        ) : task.deadlineAt ? (
          <View style={styles.timeWrap}>
            {urgent ? <Clock size={13} color={RunnaColors.coralText} /> : null}
            <Text style={[styles.timeText, urgent && styles.timeTextUrgent]}>
              {formatDeadline(task.deadlineAt)}
            </Text>
          </View>
        ) : (
          <Text style={styles.timeText}>
            {formatRelativeTime(task.createdAt)}
          </Text>
        )}
      </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.lg,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.08)',
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 10,
    overflow: 'hidden',
    ...RunnaShadows.card,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 15.5,
    color: RunnaColors.ink,
    lineHeight: 21,
  },
  pricePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RunnaRadii.full,
  },
  pricePillSky: {
    backgroundColor: RunnaColors.skySoft,
  },
  pricePillWarm: {
    backgroundColor: '#FFF3E8',
  },
  priceText: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 14.5,
    fontVariant: ['tabular-nums'],
  },
  priceTextSky: {
    color: RunnaColors.sky,
  },
  priceTextWarm: {
    color: '#EA580C',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  locationWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  locationText: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13.5,
    color: RunnaColors.slate,
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12.5,
    color: RunnaColors.muted,
  },
  timeTextUrgent: {
    color: RunnaColors.coralText,
    fontFamily: RunnaFonts.bodyBold,
  },
});
