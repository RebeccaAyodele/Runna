import { type Href, useRouter } from 'expo-router';
import { MapPin, Search, Star, X, Zap } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { RouteTrack } from '@/components/RouteTrack';
import { isTaskUrgent, TaskCard } from '@/components/TaskCard';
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
import { useInfiniteTasks } from '@/hooks/useTasks';
import type { TaskDto } from '@/types/api';
import { triggerSelectionHaptic } from '@/utils/haptics';
import { STATUS_META } from '@/utils/task-status';

type FeedFilter = 'all' | 'top_pay' | 'urgent' | 'quick';

const FILTERS: { key: FeedFilter; label: string; isStar?: boolean }[] = [
  { key: 'all', label: 'All open' },
  { key: 'top_pay', label: 'Top Pay', isStar: true },
  { key: 'urgent', label: 'Urgent' },
  { key: 'quick', label: 'Quick' },
];

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('all');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const tasksQuery = useInfiniteTasks(debouncedSearch);
  const profileQuery = usePublicProfile(user?.id);

  const rawTasks = useMemo<TaskDto[]>(
    () => tasksQuery.data?.pages.flatMap((page) => page.tasks) ?? [],
    [tasksQuery.data]
  );

  const tasks = useMemo<TaskDto[]>(() => {
    if (activeFilter === 'all') return rawTasks;
    if (activeFilter === 'top_pay') {
      return rawTasks.filter((t) => t.totalPrice >= 1500);
    }
    if (activeFilter === 'urgent') {
      return rawTasks.filter((t) => isTaskUrgent(t.deadlineAt));
    }
    return rawTasks.filter((t) => t.totalPrice < 1000);
  }, [rawTasks, activeFilter]);

  const activeRun = useMemo(() => {
    const profile = profileQuery.data;
    if (!profile) return null;

    const activeAsRunner = profile.completed.find(
      (t) => t.status === 'claimed' || t.status === 'in_progress'
    );
    if (activeAsRunner) return activeAsRunner;

    return (
      profile.posted.find(
        (t) =>
          t.status === 'claimed' ||
          t.status === 'in_progress' ||
          t.status === 'completed'
      ) ?? null
    );
  }, [profileQuery.data]);

  const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? 'Runner';

  const activeRunCtaLabel = useMemo(() => {
    if (!activeRun) return 'View run →';
    const isDoer = Boolean(user?.id && activeRun.doer?.id === user.id);
    if (isDoer && activeRun.status === 'in_progress') return 'Upload proof →';
    if (isDoer && activeRun.status === 'claimed') return 'Start run →';
    if (!isDoer && activeRun.status === 'completed') return 'Confirm →';
    return 'View run →';
  }, [activeRun, user?.id]);

  const handleRefresh = () => {
    void tasksQuery.refetch();
    void profileQuery.refetch();
  };

  const renderTopSection = () => (
    <View>
      {/* Curved Cerulean Sky Hero Header */}
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 10, 22) },
        ]}
      >
        <View style={styles.greetingRow}>
          <Text style={styles.greetingText} numberOfLines={1}>
            {getGreeting()}, {firstName}
          </Text>
          <View style={styles.campusBadge}>
            <MapPin size={12} color={RunnaColors.yellowGlow} />
            <Text style={styles.campusBadgeText}>OAU</Text>
          </View>
        </View>

        {activeRun ? (
          <Pressable
            onPress={() => router.push(`/(app)/tasks/${activeRun.id}` as Href)}
            style={({ pressed }) => [
              styles.activeCard,
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={styles.activeTopRow}>
              <View style={styles.activeStatusRow}>
                <Zap
                  size={13}
                  color={RunnaColors.yellowGlow}
                  fill={RunnaColors.yellowGlow}
                />
                <Text style={styles.activeEyebrow}>
                  ACTIVE RUN · {STATUS_META[activeRun.status].label.toUpperCase()}
                </Text>
              </View>
              <View style={styles.coralPill}>
                <Text style={styles.coralPillText}>{activeRunCtaLabel}</Text>
              </View>
            </View>
            <Text style={styles.activeRouteText} numberOfLines={1}>
              {activeRun.locationName || activeRun.title}
            </Text>
            <RouteTrack variant="onHero" />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => router.push('/(app)/tasks/new')}
            style={({ pressed }) => [
              styles.activeCard,
              styles.idleCard,
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={styles.idleTextCol}>
              <Text style={styles.activeRouteText}>
                Need something run on campus?
              </Text>
              <Text style={styles.idleSubText}>
                Post an errand for verified OAU students nearby
              </Text>
            </View>
            <View style={styles.coralPill}>
              <Text style={styles.coralPillText}>Post →</Text>
            </View>
          </Pressable>
        )}
      </View>

      {/* Overlapping Search Pill */}
      <View style={styles.searchOuter}>
        <View style={styles.searchPill}>
          <Search size={18} color={RunnaColors.muted} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="Search errands, hostels, faculty…"
            placeholderTextColor={RunnaColors.muted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {searchInput.length > 0 ? (
            <Pressable
              onPress={() => setSearchInput('')}
              hitSlop={10}
              accessibilityLabel="Clear search"
            >
              <X size={16} color={RunnaColors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsStrip}
      >
        {FILTERS.map((f) => {
          const selected = activeFilter === f.key;
          const isYellowActive = selected && f.isStar;
          return (
            <Pressable
              key={f.key}
              onPress={() => {
                triggerSelectionHaptic();
                setActiveFilter(f.key);
              }}
              style={[
                styles.filterChip,
                selected && !isYellowActive && styles.filterChipActive,
                isYellowActive && styles.filterChipYellow,
              ]}
            >
              {f.isStar ? (
                <Star
                  size={13}
                  color="#D97706"
                  fill="#FFC107"
                />
              ) : null}
              <Text
                style={[
                  styles.filterChipText,
                  selected && !isYellowActive && styles.filterChipTextActive,
                  isYellowActive && styles.filterChipTextYellow,
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.root}>
      {tasksQuery.isError && rawTasks.length === 0 ? (
        <View style={styles.flex}>
          {renderTopSection()}
          <ErrorState
            message={tasksQuery.error.message}
            onRetry={() => void tasksQuery.refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={tasksQuery.isLoading ? [] : tasks}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderTopSection()}
          contentContainerStyle={[
            styles.listContent,
            !tasksQuery.isLoading && tasks.length === 0 && styles.emptyGrow,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={
                tasksQuery.isRefetching && !tasksQuery.isFetchingNextPage
              }
              onRefresh={handleRefresh}
              tintColor={RunnaColors.sky}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.tilePad}>
              <TaskCard
                task={item}
                onPress={() =>
                  router.push(`/(app)/tasks/${item.id}` as Href)
                }
              />
            </View>
          )}
          ListEmptyComponent={
            tasksQuery.isLoading ? (
              <View style={styles.skeletonWrap}>
                <FeedSkeletonList count={4} />
              </View>
            ) : (
              <EmptyState
                title={
                  debouncedSearch || activeFilter !== 'all'
                    ? 'No open errands match'
                    : 'No open errands right now'
                }
                subtitle={
                  debouncedSearch || activeFilter !== 'all'
                    ? 'Try clearing your filter or search keyword.'
                    : 'Be the first to post an errand for OAU students nearby.'
                }
                actionLabel={
                  debouncedSearch || activeFilter !== 'all'
                    ? 'Reset filters'
                    : 'Post an errand'
                }
                onAction={() => {
                  if (debouncedSearch || activeFilter !== 'all') {
                    setSearchInput('');
                    setActiveFilter('all');
                  } else {
                    router.push('/(app)/tasks/new');
                  }
                }}
              />
            )
          }
          onEndReached={() => {
            if (tasksQuery.hasNextPage && !tasksQuery.isFetchingNextPage) {
              void tasksQuery.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            tasksQuery.isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={RunnaColors.sky} />
              </View>
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  flex: {
    flex: 1,
  },
  heroHeader: {
    backgroundColor: RunnaColors.sky,
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 36,
    borderBottomLeftRadius: RunnaRadii.xl,
    borderBottomRightRadius: RunnaRadii.xl,
    gap: 14,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  greetingText: {
    flex: 1,
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 25,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  campusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.45)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RunnaRadii.full,
  },
  campusBadgeText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12,
    color: RunnaColors.yellowGlow,
  },
  activeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 7,
  },
  idleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  idleTextCol: {
    flex: 1,
    gap: 2,
  },
  idleSubText: {
    fontFamily: RunnaFonts.body,
    fontSize: 12.5,
    color: 'rgba(255, 255, 255, 0.82)',
  },
  activeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  activeStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  activeEyebrow: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 11.5,
    color: RunnaColors.yellowGlow,
    letterSpacing: 0.3,
  },
  coralPill: {
    backgroundColor: RunnaColors.coral,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RunnaRadii.full,
  },
  coralPillText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  activeRouteText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14.5,
    color: '#FFFFFF',
  },
  searchOuter: {
    paddingHorizontal: RunnaSpacing.xl,
    marginTop: -23,
    marginBottom: 14,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.full,
    height: 48,
    paddingHorizontal: 16,
    ...RunnaShadows.floatingNav,
  },
  searchInput: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 14.5,
    color: RunnaColors.ink,
  },
  chipsStrip: {
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 14,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
    borderColor: '#D5E4F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RunnaRadii.full,
  },
  filterChipActive: {
    backgroundColor: RunnaColors.sky,
    borderColor: RunnaColors.sky,
  },
  filterChipYellow: {
    backgroundColor: RunnaColors.yellowSoft,
    borderColor: RunnaColors.yellow,
  },
  filterChipText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.slate,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipTextYellow: {
    color: RunnaColors.yellowText,
  },
  listContent: {
    paddingBottom: 112,
  },
  emptyGrow: {
    flexGrow: 1,
  },
  tilePad: {
    paddingHorizontal: RunnaSpacing.xl,
    marginBottom: 12,
  },
  skeletonWrap: {
    paddingHorizontal: RunnaSpacing.xl,
  },
  footerLoader: {
    paddingVertical: RunnaSpacing.md,
    alignItems: 'center',
  },
});
