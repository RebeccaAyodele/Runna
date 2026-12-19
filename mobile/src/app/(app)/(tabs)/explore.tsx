import { type Href, useRouter } from 'expo-router';
import { Search, X } from 'lucide-react-native';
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
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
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
import { useInfiniteTasks } from '@/hooks/useTasks';
import type { TaskDto } from '@/types/api';
import { triggerSelectionHaptic } from '@/utils/haptics';

type FeedFilter = 'all' | 'urgent' | 'quick';

const FILTERS: { key: FeedFilter; label: string }[] = [
  { key: 'all', label: 'All open' },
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

  const greetingOpacity = useSharedValue(1);
  const greetingHeight = useSharedValue(34);

  useEffect(() => {
    const timer = setTimeout(() => {
      greetingOpacity.value = withTiming(0, {
        duration: 380,
        easing: Easing.out(Easing.cubic),
      });
      greetingHeight.value = withTiming(0, {
        duration: 420,
        easing: Easing.out(Easing.cubic),
      });
    }, 4000);
    return () => clearTimeout(timer);
  }, [greetingHeight, greetingOpacity]);

  const greetingAnimatedStyle = useAnimatedStyle(() => ({
    opacity: greetingOpacity.value,
    height: greetingHeight.value,
    overflow: 'hidden',
  }));

  const rawTasks = useMemo<TaskDto[]>(
    () => tasksQuery.data?.pages.flatMap((page) => page.tasks) ?? [],
    [tasksQuery.data]
  );

  const tasks = useMemo<TaskDto[]>(() => {
    if (activeFilter === 'all') return rawTasks;
    if (activeFilter === 'urgent') {
      return rawTasks.filter((t) => isTaskUrgent(t.deadlineAt));
    }
    return rawTasks.filter((t) => t.totalPrice < 1000);
  }, [rawTasks, activeFilter]);

  const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? 'Runner';

  const handleRefresh = () => {
    void tasksQuery.refetch();
  };

  const renderTopSection = () => (
    <View>
      {/* Curved Cerulean Sky Header */}
      <View
        style={[
          styles.heroHeader,
          { paddingTop: Math.max(insets.top + 10, 22) },
        ]}
      >
        <Animated.View style={[styles.greetingRow, greetingAnimatedStyle]}>
          <Text style={styles.greetingText} numberOfLines={1}>
            {getGreeting()}, {firstName}
          </Text>
        </Animated.View>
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
          return (
            <Pressable
              key={f.key}
              onPress={() => {
                triggerSelectionHaptic();
                setActiveFilter(f.key);
              }}
              style={[
                styles.filterChip,
                selected && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selected && styles.filterChipTextActive,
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
    paddingHorizontal: RunnaSpacing.lg,
    paddingBottom: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingText: {
    flex: 1,
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 21,
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  searchOuter: {
    paddingHorizontal: RunnaSpacing.lg,
    marginTop: -21,
    marginBottom: 12,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.full,
    height: 44,
    paddingHorizontal: 15,
    ...RunnaShadows.floatingNav,
  },
  searchInput: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  chipsStrip: {
    paddingHorizontal: RunnaSpacing.lg,
    paddingBottom: 12,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
    borderColor: '#D5E4F0',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RunnaRadii.full,
  },
  filterChipActive: {
    backgroundColor: RunnaColors.sky,
    borderColor: RunnaColors.sky,
  },
  filterChipText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12.5,
    color: RunnaColors.slate,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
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
