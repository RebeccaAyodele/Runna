import { type Href, useRouter } from 'expo-router';
import { ArrowRight, Plus, Search, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { TaskCard } from '@/components/TaskCard';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/ScreenStates';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaShadows,
  RunnaSpacing,
} from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { usePublicProfile } from '@/hooks/useProfile';
import { useInfiniteTasks } from '@/hooks/useTasks';
import type { TaskDto } from '@/types/api';
import { STATUS_META } from '@/utils/task-status';

export default function ExploreScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useNetworkStatus();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const tasksQuery = useInfiniteTasks(debouncedSearch);
  const profileQuery = usePublicProfile(user?.id);

  const tasks = useMemo<TaskDto[]>(
    () => tasksQuery.data?.pages.flatMap((page) => page.tasks) ?? [],
    [tasksQuery.data]
  );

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

  const handleRefresh = () => {
    void tasksQuery.refetch();
    void profileQuery.refetch();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.brand}>Runna</Text>
            <Text style={styles.subtitle}>OAU Campus Errands</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(app)/tasks/new')}
            style={styles.postChip}
            accessibilityLabel="Post a new errand"
          >
            <Plus size={16} color="#ffffff" />
            <Text style={styles.postChipText}>Post</Text>
          </Pressable>
        </View>

        <View style={styles.searchWrap}>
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
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <X size={16} color={RunnaColors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {tasksQuery.isLoading ? (
        <LoadingState label="Finding open errands…" />
      ) : tasksQuery.isError && tasks.length === 0 ? (
        <ErrorState
          message={tasksQuery.error.message}
          onRetry={() => void tasksQuery.refetch()}
        />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            tasks.length === 0 && styles.emptyContainer,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={tasksQuery.isRefetching && !tasksQuery.isFetchingNextPage}
              onRefresh={handleRefresh}
              tintColor={RunnaColors.blue}
            />
          }
          ListHeaderComponent={
            activeRun ? (
              <Pressable
                onPress={() =>
                  router.push(`/(app)/tasks/${activeRun.id}` as Href)
                }
                style={styles.activeBanner}
              >
                <View style={styles.activeBannerLeft}>
                  <Text style={styles.activeEyebrow}>
                    Active run · {STATUS_META[activeRun.status].label}
                  </Text>
                  <Text style={styles.activeTitle} numberOfLines={1}>
                    {activeRun.title}
                  </Text>
                </View>
                <ArrowRight size={18} color={RunnaColors.blue} />
              </Pressable>
            ) : undefined
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => router.push(`/(app)/tasks/${item.id}` as Href)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title={
                debouncedSearch
                  ? 'No matching errands'
                  : 'No open errands right now'
              }
              subtitle={
                debouncedSearch
                  ? `Nothing matched “${debouncedSearch}”. Try another campus keyword.`
                  : 'Be the first to post an errand on campus.'
              }
              actionLabel={debouncedSearch ? 'Clear search' : 'Post an errand'}
              onAction={() => {
                if (debouncedSearch) {
                  setSearchInput('');
                } else {
                  router.push('/(app)/tasks/new');
                }
              }}
            />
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
                <ActivityIndicator size="small" color={RunnaColors.blue} />
              </View>
            ) : undefined
          }
        />
      )}

      {isConnected ? (
        <Pressable
          onPress={() => router.push('/(app)/tasks/new')}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          accessibilityLabel="Create new errand"
        >
          <Plus size={24} color="#ffffff" />
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  header: {
    paddingHorizontal: RunnaSpacing.lg,
    paddingTop: RunnaSpacing.sm,
    paddingBottom: RunnaSpacing.md,
    backgroundColor: RunnaColors.paper,
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
    gap: RunnaSpacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 24,
    color: RunnaColors.blue,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
  postChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: RunnaColors.coral,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RunnaRadii.full,
  },
  postChipText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: '#ffffff',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.sm,
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
    borderColor: RunnaColors.outlineStrong,
    borderRadius: RunnaRadii.md,
    paddingHorizontal: RunnaSpacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  listContent: {
    padding: RunnaSpacing.lg,
    gap: RunnaSpacing.md,
    paddingBottom: 96,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: RunnaColors.blueSoft,
    borderWidth: 1,
    borderColor: RunnaColors.blue,
    borderRadius: RunnaRadii.md,
    paddingHorizontal: RunnaSpacing.md,
    paddingVertical: RunnaSpacing.sm + 2,
    gap: RunnaSpacing.sm,
  },
  activeBannerLeft: {
    flex: 1,
    gap: 2,
  },
  activeEyebrow: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12,
    color: RunnaColors.blue,
  },
  activeTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 15,
    color: RunnaColors.ink,
  },
  footerLoader: {
    paddingVertical: RunnaSpacing.md,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: RunnaSpacing.lg,
    bottom: RunnaSpacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: RunnaColors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    ...RunnaShadows.buttonCoral,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});
