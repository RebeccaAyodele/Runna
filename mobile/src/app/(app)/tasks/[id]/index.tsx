import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Camera,
  Clock,
  Flag,
  MapPin,
  ShieldCheck,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { Avatar } from '@/components/Avatar';
import { StatusTimeline } from '@/components/StatusTimeline';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormAlert } from '@/components/ui/FormAlert';
import { ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import {
  useCancelTask,
  useClaimTask,
  useCompleteTask,
  useConfirmTask,
  useDisputeTask,
  useStartTask,
  useTaskDetail,
} from '@/hooks/useTasks';
import {
  formatDeadline,
  formatNaira,
  formatRelativeTime,
} from '@/utils/format';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useNetworkStatus();
  const [actionError, setActionError] = useState<string | null>(null);

  const taskQuery = useTaskDetail(id);
  const claimMutation = useClaimTask();
  const startMutation = useStartTask();
  const completeMutation = useCompleteTask();
  const confirmMutation = useConfirmTask();
  const disputeMutation = useDisputeTask();
  const cancelMutation = useCancelTask();

  const isMutating =
    claimMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending ||
    confirmMutation.isPending ||
    disputeMutation.isPending ||
    cancelMutation.isPending;

  const task = taskQuery.data;

  const runAction = async (fn: () => Promise<unknown>) => {
    setActionError(null);
    if (!isConnected) {
      setActionError('You are offline. Reconnect to update this errand.');
      return;
    }
    try {
      await fn();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Action failed. Please try again.'
      );
    }
  };

  const handleCancel = () => {
    if (!task) return;
    Alert.alert(
      'Cancel this errand?',
      'Open errands can be cancelled before a runner claims them.',
      [
        { text: 'Keep errand', style: 'cancel' },
        {
          text: 'Cancel errand',
          style: 'destructive',
          onPress: () => void runAction(() => cancelMutation.mutateAsync({ taskId: task.id })),
        },
      ]
    );
  };

  const handleDispute = () => {
    if (!task) return;
    Alert.alert(
      'Report a dispute?',
      'This flags the errand for support review.',
      [
        { text: 'Never mind', style: 'cancel' },
        {
          text: 'Open dispute',
          style: 'destructive',
          onPress: () => void runAction(() => disputeMutation.mutateAsync({ taskId: task.id })),
        },
      ]
    );
  };

  if (taskQuery.isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <LoadingState label="Loading errand details…" />
      </SafeAreaView>
    );
  }

  if (taskQuery.isError || !task) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityLabel="Go back"
            hitSlop={8}
          >
            <ArrowLeft size={20} color={RunnaColors.ink} />
          </Pressable>
        </View>
        <ErrorState
          message={taskQuery.error?.message ?? 'Errand not found.'}
          onRetry={() => void taskQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const isPoster = user?.id === task.poster.id;
  const isDoer = Boolean(user?.id && task.doer?.id === user.id);
  const canDispute =
    (isPoster || isDoer) &&
    (task.status === 'claimed' ||
      task.status === 'in_progress' ||
      task.status === 'completed');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          hitSlop={8}
        >
          <ArrowLeft size={20} color={RunnaColors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Errand details</Text>
        <StatusBadge status={task.status} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={taskQuery.isRefetching}
            onRefresh={() => void taskQuery.refetch()}
            tintColor={RunnaColors.blue}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <FormAlert message={actionError} />

        <Card style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{task.title}</Text>
            <View style={styles.priceBadge}>
              <Text style={styles.priceText}>{formatNaira(task.totalPrice)}</Text>
            </View>
          </View>

          <View style={styles.metaStack}>
            <View style={styles.metaRow}>
              <MapPin size={16} color={RunnaColors.blue} />
              <Text style={styles.metaText}>{task.locationName}</Text>
            </View>
            {task.deadlineAt ? (
              <View style={styles.metaRow}>
                <Clock size={16} color={RunnaColors.coral} />
                <Text style={styles.metaText}>
                  Due {formatDeadline(task.deadlineAt)}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.bodyText}>{task.description}</Text>

          {task.proofRequirement ? (
            <>
              <Text style={styles.sectionLabel}>Required proof</Text>
              <View style={styles.proofReqBox}>
                <Camera size={16} color={RunnaColors.blue} />
                <Text style={styles.proofReqText}>{task.proofRequirement}</Text>
              </View>
            </>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Progress</Text>
          <StatusTimeline task={task} />
        </Card>

        {task.proofPhotoUrl ? (
          <Card style={styles.card}>
            <View style={styles.proofHeader}>
              <ShieldCheck size={18} color={RunnaColors.success} />
              <Text style={styles.sectionTitle}>Submitted proof</Text>
            </View>
            <Image
              source={{ uri: task.proofPhotoUrl }}
              style={styles.proofImage}
              contentFit="cover"
            />
          </Card>
        ) : null}

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>People</Text>
          <View style={styles.personRow}>
            <Avatar
              name={task.poster.fullName}
              uri={task.poster.avatarUrl}
              size={38}
            />
            <View style={styles.personInfo}>
              <Text style={styles.personName}>
                {task.poster.fullName}
                {isPoster ? ' (You)' : ''}
              </Text>
              <Text style={styles.personRole}>
                Poster · {formatRelativeTime(task.createdAt)}
              </Text>
            </View>
          </View>

          {task.doer ? (
            <View style={[styles.personRow, styles.personSpacer]}>
              <Avatar
                name={task.doer.fullName}
                uri={task.doer.avatarUrl}
                size={38}
              />
              <View style={styles.personInfo}>
                <Text style={styles.personName}>
                  {task.doer.fullName}
                  {isDoer ? ' (You)' : ''}
                </Text>
                <Text style={styles.personRole}>Assigned runner</Text>
              </View>
            </View>
          ) : null}
        </Card>

        {/* Role-based lifecycle actions */}
        <View style={styles.actionsBlock}>
          {task.status === 'open' && !isPoster ? (
            <Button
              title="Claim this errand"
              onPress={() =>
                void runAction(() => claimMutation.mutateAsync({ taskId: task.id }))
              }
              loading={claimMutation.isPending}
              disabled={isMutating || !isConnected}
            />
          ) : null}

          {task.status === 'open' && isPoster ? (
            <Button
              title="Cancel errand"
              variant="outline"
              onPress={handleCancel}
              loading={cancelMutation.isPending}
              disabled={isMutating || !isConnected}
            />
          ) : null}

          {task.status === 'claimed' && isDoer ? (
            <Button
              title="Start errand"
              variant="secondary"
              onPress={() =>
                void runAction(() => startMutation.mutateAsync({ taskId: task.id }))
              }
              loading={startMutation.isPending}
              disabled={isMutating || !isConnected}
            />
          ) : null}

          {task.status === 'in_progress' && isDoer ? (
            task.proofRequirement.trim().length > 0 ? (
              <Button
                title="I’m done — upload proof"
                onPress={() =>
                  router.push({
                    pathname: '/(app)/tasks/[id]/proof',
                    params: { id: task.id },
                  })
                }
                disabled={isMutating || !isConnected}
              />
            ) : (
              <Button
                title="Mark as completed"
                onPress={() =>
                  void runAction(() =>
                    completeMutation.mutateAsync({ taskId: task.id })
                  )
                }
                loading={completeMutation.isPending}
                disabled={isMutating || !isConnected}
              />
            )
          ) : null}

          {task.status === 'completed' && isPoster ? (
            <Button
              title="Confirm completion"
              onPress={() =>
                void runAction(() =>
                  confirmMutation.mutateAsync({ taskId: task.id })
                )
              }
              loading={confirmMutation.isPending}
              disabled={isMutating || !isConnected}
            />
          ) : null}

          {canDispute ? (
            <Pressable
              onPress={handleDispute}
              disabled={isMutating || !isConnected}
              style={styles.disputeLink}
            >
              <Flag size={14} color={RunnaColors.danger} />
              <Text style={styles.disputeText}>Report a dispute</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: RunnaSpacing.lg,
    paddingVertical: RunnaSpacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
    gap: RunnaSpacing.sm,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: RunnaFonts.heading,
    fontSize: 18,
    color: RunnaColors.ink,
  },
  scroll: {
    padding: RunnaSpacing.lg,
    gap: RunnaSpacing.md,
    paddingBottom: RunnaSpacing.xxl,
  },
  card: {
    gap: RunnaSpacing.sm + 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: RunnaSpacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: RunnaFonts.heading,
    fontSize: 20,
    color: RunnaColors.ink,
    lineHeight: 26,
  },
  priceBadge: {
    backgroundColor: RunnaColors.coralSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RunnaRadii.full,
  },
  priceText: {
    fontFamily: RunnaFonts.heading,
    fontSize: 16,
    color: RunnaColors.coral,
  },
  metaStack: {
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 14,
    color: RunnaColors.slate,
  },
  divider: {
    height: 1,
    backgroundColor: RunnaColors.outline,
    marginVertical: RunnaSpacing.xs,
  },
  sectionTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 16,
    color: RunnaColors.ink,
  },
  sectionLabel: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12,
    color: RunnaColors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  bodyText: {
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    color: RunnaColors.ink,
    lineHeight: 22,
  },
  proofReqBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.sm,
    backgroundColor: RunnaColors.blueMist,
    borderRadius: RunnaRadii.md,
    padding: RunnaSpacing.md,
  },
  proofReqText: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  proofHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proofImage: {
    width: '100%',
    height: 220,
    borderRadius: RunnaRadii.md,
    backgroundColor: RunnaColors.surfaceMuted,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.md,
  },
  personSpacer: {
    paddingTop: RunnaSpacing.sm,
    borderTopWidth: 1,
    borderTopColor: RunnaColors.outline,
  },
  personInfo: {
    flex: 1,
    gap: 2,
  },
  personName: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  personRole: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
  actionsBlock: {
    gap: RunnaSpacing.md,
    paddingTop: RunnaSpacing.xs,
  },
  disputeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: RunnaSpacing.sm,
  },
  disputeText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.danger,
  },
});
