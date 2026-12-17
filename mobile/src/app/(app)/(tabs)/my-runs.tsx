import { type Href, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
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
  RunnaSpacing,
} from '@/constants/theme';
import { usePublicProfile } from '@/hooks/useProfile';
import type { TaskDto } from '@/types/api';

type RunTab = 'running' | 'posted';

export default function MyRunsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<RunTab>('running');
  const profileQuery = usePublicProfile(user?.id);

  const items = useMemo<TaskDto[]>(() => {
    const profile = profileQuery.data;
    if (!profile) return [];
    return activeTab === 'running' ? profile.completed : profile.posted;
  }, [profileQuery.data, activeTab]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Runs</Text>
        <View style={styles.segmented}>
          <Pressable
            onPress={() => setActiveTab('running')}
            style={[
              styles.segmentBtn,
              activeTab === 'running' && styles.segmentActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === 'running' && styles.segmentTextActive,
              ]}
            >
              Claimed & Done
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('posted')}
            style={[
              styles.segmentBtn,
              activeTab === 'posted' && styles.segmentActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === 'posted' && styles.segmentTextActive,
              ]}
            >
              Posted
            </Text>
          </Pressable>
        </View>
      </View>

      {profileQuery.isLoading ? (
        <LoadingState label="Loading your errands…" />
      ) : profileQuery.isError && !profileQuery.data ? (
        <ErrorState
          message={profileQuery.error.message}
          onRetry={() => void profileQuery.refetch()}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            items.length === 0 && styles.emptyContainer,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => void profileQuery.refetch()}
              tintColor={RunnaColors.blue}
            />
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              showStatus
              onPress={() => router.push(`/(app)/tasks/${item.id}` as Href)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title={
                activeTab === 'running'
                  ? 'No claimed errands yet'
                  : 'You haven’t posted any errands'
              }
              subtitle={
                activeTab === 'running'
                  ? 'Browse open errands on campus and claim one to start earning.'
                  : 'Post an errand when you need something picked up or delivered.'
              }
              actionLabel={
                activeTab === 'running' ? 'Explore errands' : 'Post an errand'
              }
              onAction={() => {
                if (activeTab === 'running') {
                  router.push('/(app)/(tabs)/explore');
                } else {
                  router.push('/(app)/tasks/new');
                }
              }}
            />
          }
        />
      )}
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
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
    gap: RunnaSpacing.md,
  },
  title: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 24,
    color: RunnaColors.ink,
    letterSpacing: -0.4,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: RunnaColors.surfaceMuted,
    borderRadius: RunnaRadii.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RunnaRadii.sm,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: RunnaColors.surface,
  },
  segmentText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  segmentTextActive: {
    fontFamily: RunnaFonts.bodySemiBold,
    color: RunnaColors.ink,
  },
  listContent: {
    padding: RunnaSpacing.lg,
    gap: RunnaSpacing.md,
    paddingBottom: RunnaSpacing.xxl,
  },
  emptyContainer: {
    flexGrow: 1,
  },
});
