import { type Href, useRouter } from 'expo-router';
import { Check, MapPin } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { RouteTrack } from '@/components/RouteTrack';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState } from '@/components/ui/ScreenStates';
import { FeedSkeletonList } from '@/components/ui/Skeleton';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaShadows,
  RunnaSpacing,
} from '@/constants/theme';
import { usePublicProfile } from '@/hooks/useProfile';
import type { TaskDto } from '@/types/api';
import { formatNaira, formatRelativeTime } from '@/utils/format';
import { triggerSelectionHaptic } from '@/utils/haptics';
import { STATUS_META } from '@/utils/task-status';

type RunTab = 'running' | 'posted';

export default function MyRunsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<RunTab>('running');
  const profileQuery = usePublicProfile(user?.id);

  const { attentionItems, historyItems } = useMemo(() => {
    const profile = profileQuery.data;
    if (!profile) {
      return { attentionItems: [] as TaskDto[], historyItems: [] as TaskDto[] };
    }

    const list = activeTab === 'running' ? profile.completed : profile.posted;
    const attention: TaskDto[] = [];
    const rest: TaskDto[] = [];

    for (const item of list) {
      const needsRunnerAction =
        activeTab === 'running' &&
        (item.status === 'claimed' || item.status === 'in_progress');
      const needsPosterAction =
        activeTab === 'posted' && item.status === 'completed';

      if (needsRunnerAction || needsPosterAction) {
        attention.push(item);
      } else {
        rest.push(item);
      }
    }

    return { attentionItems: attention, historyItems: rest };
  }, [profileQuery.data, activeTab]);

  const totalCount = attentionItems.length + historyItems.length;

  return (
    <View style={styles.root}>
      {/* Curved Cerulean Sky Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top + 10, 22) },
        ]}
      >
        <Text style={styles.headerTitle}>My Runs</Text>

        <View style={styles.segmentedTrack}>
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setActiveTab('running');
            }}
            style={[
              styles.segmentBtn,
              activeTab === 'running' && styles.segmentBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === 'running' && styles.segmentTextActive,
              ]}
            >
              Claimed & Active
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setActiveTab('posted');
            }}
            style={[
              styles.segmentBtn,
              activeTab === 'posted' && styles.segmentBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === 'posted' && styles.segmentTextActive,
              ]}
            >
              Posted by me
            </Text>
          </Pressable>
        </View>
      </View>

      {profileQuery.isLoading ? (
        <View style={styles.skeletonWrap}>
          <FeedSkeletonList count={4} />
        </View>
      ) : profileQuery.isError && !profileQuery.data ? (
        <ErrorState
          message={profileQuery.error.message}
          onRetry={() => void profileQuery.refetch()}
        />
      ) : totalCount === 0 ? (
        <EmptyState
          title={
            activeTab === 'running'
              ? 'No active runs yet'
              : 'You haven’t posted any errands'
          }
          subtitle={
            activeTab === 'running'
              ? 'Claim an errand on Explore to start earning on campus.'
              : 'Post an errand whenever you need a hand across OAU.'
          }
          actionLabel={
            activeTab === 'running' ? 'Browse errands' : 'Post an errand'
          }
          onAction={() => {
            if (activeTab === 'running') {
              router.push('/(app)/(tabs)/explore');
            } else {
              router.push('/(app)/tasks/new');
            }
          }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => void profileQuery.refetch()}
              tintColor={RunnaColors.sky}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {attentionItems.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Needs your action</Text>
                <View style={styles.yellowCountPill}>
                  <Text style={styles.yellowCountText}>
                    {attentionItems.length} active
                  </Text>
                </View>
              </View>

              {attentionItems.map((task) => {
                const actionTitle =
                  activeTab === 'posted'
                    ? 'Review & confirm completion'
                    : task.status === 'claimed'
                      ? 'Start errand now'
                      : task.proofRequirement.trim().length > 0
                        ? 'Upload proof to complete'
                        : 'Mark as completed';

                return (
                  <Pressable
                    key={task.id}
                    onPress={() =>
                      router.push(`/(app)/tasks/${task.id}` as Href)
                    }
                    style={styles.attentionCard}
                  >
                    <View style={styles.attentionTopRow}>
                      <RouteTrack variant="onLight" style={styles.miniTrack} />
                      <View style={styles.coralStatusPill}>
                        <Text style={styles.coralStatusText}>
                          {STATUS_META[task.status].label}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.attentionTitleRow}>
                      <Text style={styles.attentionTitle} numberOfLines={2}>
                        {task.title}
                      </Text>
                      <Text style={styles.attentionPrice}>
                        {formatNaira(task.totalPrice)}
                      </Text>
                    </View>

                    <View style={styles.locationRow}>
                      <MapPin size={13} color={RunnaColors.sky} />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {task.locationName}
                      </Text>
                    </View>

                    <Button
                      title={actionTitle}
                      onPress={() => {
                        if (
                          activeTab === 'running' &&
                          task.status === 'in_progress' &&
                          task.proofRequirement.trim().length > 0
                        ) {
                          router.push(`/(app)/tasks/${task.id}/proof` as Href);
                        } else {
                          router.push(`/(app)/tasks/${task.id}` as Href);
                        }
                      }}
                      style={styles.attentionBtn}
                    />
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {historyItems.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {activeTab === 'running' ? 'Past runs' : 'Posted history'}
              </Text>

              <View style={styles.groupedList}>
                {historyItems.map((task, index) => {
                  const isDone = task.status === 'confirmed';
                  const isBlocked =
                    task.status === 'disputed' ||
                    task.status === 'cancelled' ||
                    task.status === 'expired' ||
                    task.status === 'missed_deadline';
                  const isLast = index === historyItems.length - 1;

                  return (
                    <Pressable
                      key={task.id}
                      onPress={() =>
                        router.push(`/(app)/tasks/${task.id}` as Href)
                      }
                      android_ripple={{ color: 'rgba(2, 132, 199, 0.08)' }}
                      style={[styles.historyRow, !isLast && styles.rowBorder]}
                    >
                      <View
                        style={[
                          styles.statusCircle,
                          isDone
                            ? styles.circleDone
                            : isBlocked
                              ? styles.circleBlocked
                              : styles.circleActive,
                        ]}
                      >
                        {isDone ? (
                          <Check size={13} color="#FFFFFF" strokeWidth={3} />
                        ) : (
                          <View
                            style={[
                              styles.innerDot,
                              {
                                backgroundColor: isBlocked
                                  ? RunnaColors.danger
                                  : RunnaColors.sky,
                              },
                            ]}
                          />
                        )}
                      </View>

                      <View style={styles.historyTextCol}>
                        <Text style={styles.historyTitle} numberOfLines={1}>
                          {task.title}
                        </Text>
                        <Text
                          style={[
                            styles.historySub,
                            isBlocked && styles.historySubDanger,
                          ]}
                        >
                          {STATUS_META[task.status].label} ·{' '}
                          {formatRelativeTime(task.createdAt)}
                        </Text>
                      </View>

                      <Text style={styles.historyAmount}>
                        {formatNaira(task.totalPrice)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  header: {
    backgroundColor: RunnaColors.sky,
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 20,
    borderBottomLeftRadius: RunnaRadii.xl,
    borderBottomRightRadius: RunnaRadii.xl,
    gap: 14,
  },
  headerTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: RunnaRadii.full,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 38,
    borderRadius: RunnaRadii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  segmentTextActive: {
    color: RunnaColors.sky,
  },
  skeletonWrap: {
    padding: RunnaSpacing.xl,
  },
  scrollContent: {
    padding: RunnaSpacing.xl,
    gap: 22,
    paddingBottom: 112,
  },
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 15.5,
    color: RunnaColors.ink,
  },
  yellowCountPill: {
    backgroundColor: RunnaColors.yellowSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RunnaRadii.full,
  },
  yellowCountText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 11.5,
    color: RunnaColors.yellowText,
  },
  attentionCard: {
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.lg,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.09)',
    padding: 16,
    gap: 10,
    ...RunnaShadows.card,
  },
  attentionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  miniTrack: {
    width: 120,
  },
  coralStatusPill: {
    backgroundColor: RunnaColors.coralSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RunnaRadii.full,
  },
  coralStatusText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 11.5,
    color: RunnaColors.coralText,
  },
  attentionTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  attentionTitle: {
    flex: 1,
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 15.5,
    color: RunnaColors.ink,
  },
  attentionPrice: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 15.5,
    color: RunnaColors.ink,
    fontVariant: ['tabular-nums'],
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  locationText: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  attentionBtn: {
    height: 46,
    marginTop: 4,
  },
  groupedList: {
    backgroundColor: RunnaColors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    overflow: 'hidden',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
  },
  statusCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDone: {
    backgroundColor: RunnaColors.success,
  },
  circleBlocked: {
    backgroundColor: RunnaColors.dangerSoft,
  },
  circleActive: {
    backgroundColor: RunnaColors.skyPill,
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  historyTextCol: {
    flex: 1,
    gap: 2,
  },
  historyTitle: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14.5,
    color: RunnaColors.ink,
  },
  historySub: {
    fontFamily: RunnaFonts.body,
    fontSize: 12.5,
    color: RunnaColors.muted,
  },
  historySubDanger: {
    color: RunnaColors.danger,
  },
  historyAmount: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14,
    color: RunnaColors.ink,
    fontVariant: ['tabular-nums'],
  },
});
