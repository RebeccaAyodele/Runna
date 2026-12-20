import { Image } from 'expo-image';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Camera,
  Check,
  Clock,
  Flag,
  MoreVertical,
  Share2,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { AnimatedPip } from '@/components/AnimatedPip';
import { Avatar } from '@/components/Avatar';
import { RouteTrack } from '@/components/RouteTrack';
import { StatusTimeline } from '@/components/StatusTimeline';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { ErrorState } from '@/components/ui/ScreenStates';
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
import { triggerSuccessHaptic } from '@/utils/haptics';
import { STATUS_META } from '@/utils/task-status';

const TIER_SHORT: Record<string, string> = {
  new: 'New',
  established: 'Established',
  trusted: 'Trusted',
};

function parseRouteStops(locationName: string): { from: string; to: string | null } {
  const parts = locationName.split(/\s*(?:→|->| to )\s*/i).filter(Boolean);
  if (parts.length >= 2) {
    return { from: parts[0], to: parts.slice(1).join(' → ') };
  }
  return { from: locationName, to: null };
}

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { isConnected } = useNetworkStatus();

  const [actionError, setActionError] = useState<string | null>(null);
  const [claimSheetOpen, setClaimSheetOpen] = useState(false);
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [menuSheetOpen, setMenuSheetOpen] = useState(false);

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

  const stops = useMemo(
    () => parseRouteStops(task?.locationName ?? ''),
    [task?.locationName]
  );

  const runAction = async (fn: () => Promise<unknown>, celebrate = false) => {
    setActionError(null);
    if (!isConnected) {
      setActionError('You are offline. Reconnect to update this errand.');
      return;
    }
    try {
      await fn();
      if (celebrate) triggerSuccessHaptic();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Action failed. Please try again.'
      );
    }
  };

  if (taskQuery.isLoading) {
    return (
      <View style={[styles.loadingRoot, styles.loadingCenter, { paddingTop: insets.top }]}>
        <AnimatedPip size={128} variant="carry" accessibilityLabel="Pip walking with book and bag" />
      </View>
    );
  }

  if (taskQuery.isError || !task) {
    return (
      <View style={[styles.loadingRoot, { paddingTop: insets.top + 8 }]}>
        <View style={styles.errorTopBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.errorBackBtn}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={20} color={RunnaColors.ink} />
          </Pressable>
        </View>
        <ErrorState
          message={taskQuery.error?.message ?? 'Errand not found.'}
          onRetry={() => void taskQuery.refetch()}
        />
      </View>
    );
  }

  const isPoster = user?.id === task.poster.id;
  const isDoer = Boolean(user?.id && task.doer?.id === user.id);
  const canCancel = isPoster && task.status === 'open';
  const canDispute =
    (isPoster || isDoer) &&
    (task.status === 'claimed' ||
      task.status === 'in_progress' ||
      task.status === 'completed');
  const hasOverflowActions = canCancel || canDispute;

  const handleShareLink = async () => {
    try {
      await Share.share({
        message: `Check out this OAU errand on Runna: ${task.title} (${formatNaira(task.totalPrice)}) — runna://tasks/${task.id}`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scrollBg}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={taskQuery.isRefetching}
            onRefresh={() => void taskQuery.refetch()}
            tintColor="#FFFFFF"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Cerulean Sky Visual Route Hero */}
        <View
          style={[
            styles.hero,
            { paddingTop: Math.max(insets.top + 6, 18) },
          ]}
        >
          <View style={styles.navRow}>
            <Pressable
              onPress={() => router.back()}
              style={styles.heroIconBtn}
              accessibilityLabel="Go back"
              hitSlop={8}
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>
            <View style={styles.navRightRow}>
              <Pressable
                onPress={() => void handleShareLink()}
                style={styles.heroIconBtn}
                accessibilityLabel="Share errand link"
                hitSlop={8}
              >
                <Share2 size={18} color="#FFFFFF" />
              </Pressable>
              {hasOverflowActions ? (
                <Pressable
                  onPress={() => setMenuSheetOpen(true)}
                  style={styles.heroIconBtn}
                  accessibilityLabel="More options"
                  hitSlop={8}
                >
                  <MoreVertical size={20} color="#FFFFFF" />
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.priceDeadlineRow}>
            <Text style={styles.heroMoney}>{formatNaira(task.totalPrice)}</Text>
            {task.deadlineAt ? (
              <View style={styles.deadlinePill}>
                <Clock size={14} color="#FFFFFF" />
                <Text style={styles.deadlinePillText}>
                  {formatDeadline(task.deadlineAt)}
                </Text>
              </View>
            ) : (
              <View style={styles.flexiblePill}>
                <Text style={styles.flexiblePillText}>Flexible time</Text>
              </View>
            )}
          </View>

          <View style={styles.routeBox}>
            {task.status === 'claimed' ||
            task.status === 'in_progress' ||
            task.status === 'completed' ||
            task.status === 'confirmed' ? (
              <View style={styles.pipStatusRow}>
                <AnimatedPip
                  size={66}
                  variant={task.status === 'confirmed' ? 'celebrate' : 'hop'}
                />
                <View style={styles.pipStatusTextCol}>
                  <Text style={styles.pipStatusTitle}>
                    {STATUS_META[task.status].label}
                  </Text>
                  <Text style={styles.pipStatusHint}>
                    {STATUS_META[task.status].hint}
                  </Text>
                </View>
              </View>
            ) : (
              <RouteTrack variant="onHero" />
            )}
            <View style={styles.stopsRow}>
              <Text style={styles.stopText} numberOfLines={1}>
                A · {stops.from}
              </Text>
              {stops.to ? (
                <Text style={[styles.stopText, styles.stopRight]} numberOfLines={1}>
                  B · {stops.to}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Rising Pure White Sheet */}
        <View style={styles.risingSheet}>
          <StatusTimeline task={task} />

          <FormAlert message={actionError} />

          <View style={styles.textBlock}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.taskBody}>{task.description}</Text>
          </View>

          {task.proofRequirement ? (
            <View style={styles.proofCallout}>
              <Camera size={19} color={RunnaColors.sky} style={styles.proofIcon} />
              <View style={styles.proofTextCol}>
                <Text style={styles.proofTitle}>Proof required</Text>
                <Text style={styles.proofDesc}>{task.proofRequirement}</Text>
              </View>
            </View>
          ) : null}

          {task.proofPhotoUrl ? (
            <View style={styles.proofPhotoBlock}>
              <View style={styles.proofPhotoHeader}>
                <ShieldCheck size={17} color={RunnaColors.successText} />
                <Text style={styles.proofPhotoLabel}>Submitted proof photo</Text>
              </View>
              <Image
                source={{ uri: task.proofPhotoUrl }}
                style={styles.proofImage}
                contentFit="cover"
              />
            </View>
          ) : null}

          {/* Requester & Runner */}
          <View style={styles.peopleStack}>
            <View style={styles.personCard}>
              <View style={styles.personLeft}>
                <Avatar
                  name={task.poster.fullName}
                  uri={task.poster.avatarUrl}
                  size={42}
                />
                <View style={styles.personMeta}>
                  <Text style={styles.personName}>
                    {task.poster.fullName}
                    {isPoster ? ' (You)' : ''}
                  </Text>
                  <View style={styles.verifiedRow}>
                    <Check size={12} color={RunnaColors.sky} strokeWidth={3} />
                    <Text style={styles.verifiedText}>
                      Verified OAU student · {formatRelativeTime(task.createdAt)}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.tierBadge}>
                <Star size={11} color="#D97706" fill="#FFC107" />
                <Text style={styles.tierBadgeText}>
                  {TIER_SHORT[task.poster.trustTier] ?? 'New'}
                </Text>
              </View>
            </View>

            {task.doer ? (
              <View style={styles.personCard}>
                <View style={styles.personLeft}>
                  <Avatar
                    name={task.doer.fullName}
                    uri={task.doer.avatarUrl}
                    size={42}
                  />
                  <View style={styles.personMeta}>
                    <Text style={styles.personName}>
                      {task.doer.fullName}
                      {isDoer ? ' (You)' : ''}
                    </Text>
                    <Text style={styles.runnerRoleText}>Assigned runner</Text>
                  </View>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Thumb-Zone Bottom Action Bar */}
      <View
        style={[
          styles.stickyDock,
          { paddingBottom: Math.max(insets.bottom + 8, 14) },
        ]}
      >
        {task.status === 'open' && !isPoster ? (
          <Button
            title={`Claim this run · ${formatNaira(task.totalPrice)}`}
            onPress={() => setClaimSheetOpen(true)}
            loading={claimMutation.isPending}
            disabled={isMutating || !isConnected}
            style={styles.fullBtn}
          />
        ) : task.status === 'open' && isPoster ? (
          <View style={styles.posterOpenDock}>
            <View style={styles.posterOpenMeta}>
              <Text style={styles.passiveDockTitle}>Open errand</Text>
              <Text style={styles.passiveDockHint}>Waiting for a runner</Text>
            </View>
            <Button
              title="Delete errand"
              variant="danger"
              onPress={() => setDeleteSheetOpen(true)}
              loading={cancelMutation.isPending}
              disabled={isMutating || !isConnected}
              style={styles.deleteDockBtn}
            />
          </View>
        ) : task.status === 'claimed' && isDoer ? (
          <Button
            title="Start errand now"
            onPress={() =>
              void runAction(
                () => startMutation.mutateAsync({ taskId: task.id }),
                true
              )
            }
            loading={startMutation.isPending}
            disabled={isMutating || !isConnected}
            style={styles.fullBtn}
          />
        ) : task.status === 'in_progress' && isDoer ? (
          task.proofRequirement.trim().length > 0 ? (
            <Button
              title="Upload proof to complete"
              onPress={() =>
                router.push(`/(app)/tasks/${task.id}/proof` as Href)
              }
              disabled={isMutating || !isConnected}
              style={styles.fullBtn}
            />
          ) : (
            <Button
              title="Mark as completed"
              onPress={() =>
                void runAction(
                  () => completeMutation.mutateAsync({ taskId: task.id }),
                  true
                )
              }
              loading={completeMutation.isPending}
              disabled={isMutating || !isConnected}
              style={styles.fullBtn}
            />
          )
        ) : task.status === 'completed' && isPoster ? (
          <Button
            title="Confirm & complete"
            onPress={() =>
              void runAction(
                () => confirmMutation.mutateAsync({ taskId: task.id }),
                true
              )
            }
            loading={confirmMutation.isPending}
            disabled={isMutating || !isConnected}
            style={styles.fullBtn}
          />
        ) : (
          <View style={styles.passiveDockNote}>
            <Text style={styles.passiveDockTitle}>
              {STATUS_META[task.status].label}
            </Text>
            <Text style={styles.passiveDockHint}>
              {STATUS_META[task.status].hint}
            </Text>
          </View>
        )}
      </View>

      {/* Claim Confirmation Bottom Sheet */}
      <BottomSheetModal
        visible={claimSheetOpen}
        onClose={() => setClaimSheetOpen(false)}
      >
        <Text style={styles.sheetTitle}>Claim this errand?</Text>
        <View style={styles.sheetSummary}>
          <Text style={styles.sheetRoute}>{task.locationName}</Text>
          <Text style={styles.sheetMeta}>
            Reward: {formatNaira(task.totalPrice)}
            {task.deadlineAt ? ` · Due ${formatDeadline(task.deadlineAt)}` : ''}
          </Text>
        </View>
        <View style={styles.sheetButtons}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => setClaimSheetOpen(false)}
            style={styles.sheetCancelBtn}
          />
          <Button
            title="Confirm & claim"
            onPress={() => {
              setClaimSheetOpen(false);
              void runAction(
                () => claimMutation.mutateAsync({ taskId: task.id }),
                true
              );
            }}
            loading={claimMutation.isPending}
            style={styles.sheetConfirmBtn}
          />
        </View>
      </BottomSheetModal>

      {/* Overflow Actions Bottom Sheet (Cancel / Dispute) */}
      <BottomSheetModal
        visible={menuSheetOpen}
        onClose={() => setMenuSheetOpen(false)}
      >
        <Text style={styles.sheetTitle}>Errand options</Text>
        {canCancel ? (
          <Pressable
            onPress={() => {
              setMenuSheetOpen(false);
              void runAction(() =>
                cancelMutation.mutateAsync({ taskId: task.id })
              );
            }}
            style={styles.sheetOptionRow}
          >
            <XCircle size={19} color={RunnaColors.danger} />
            <View style={styles.sheetOptionTextCol}>
              <Text style={styles.sheetOptionDanger}>Cancel this errand</Text>
              <Text style={styles.sheetOptionSub}>
                Removes this open errand from the campus feed
              </Text>
            </View>
          </Pressable>
        ) : null}

        {canDispute ? (
          <Pressable
            onPress={() => {
              setMenuSheetOpen(false);
              void runAction(() =>
                disputeMutation.mutateAsync({ taskId: task.id })
              );
            }}
            style={styles.sheetOptionRow}
          >
            <Flag size={19} color={RunnaColors.danger} />
            <View style={styles.sheetOptionTextCol}>
              <Text style={styles.sheetOptionDanger}>Report a dispute</Text>
              <Text style={styles.sheetOptionSub}>
                Flags this errand for Runna support review
              </Text>
            </View>
          </Pressable>
        ) : null}

        <Button
          title="Close"
          variant="outline"
          onPress={() => setMenuSheetOpen(false)}
        />
      </BottomSheetModal>

      {/* Delete Open Errand Confirmation Sheet */}
      <BottomSheetModal
        visible={deleteSheetOpen}
        onClose={() => setDeleteSheetOpen(false)}
      >
        <Text style={styles.sheetTitle}>Delete this errand?</Text>
        <Text style={styles.sheetOptionSub}>
          This removes your open errand from the campus feed since no runner has
          claimed it yet.
        </Text>
        <View style={styles.sheetButtons}>
          <Button
            title="Keep errand"
            variant="outline"
            onPress={() => setDeleteSheetOpen(false)}
            style={styles.sheetCancelBtn}
          />
          <Button
            title="Delete"
            variant="danger"
            onPress={() => {
              setDeleteSheetOpen(false);
              void runAction(async () => {
                await cancelMutation.mutateAsync({ taskId: task.id });
                router.back();
              });
            }}
            loading={cancelMutation.isPending}
            style={styles.sheetConfirmBtn}
          />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  errorTopBar: {
    paddingHorizontal: RunnaSpacing.xl,
  },
  errorBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: RunnaColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBg: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
  },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    backgroundColor: RunnaColors.sky,
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 24,
    gap: 16,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconSpacer: {
    width: 40,
    height: 40,
  },
  navTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 15.5,
    color: '#FFFFFF',
  },
  priceDeadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroMoney: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 36,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
  },
  deadlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: RunnaColors.coral,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RunnaRadii.full,
  },
  deadlinePillText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  flexiblePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RunnaRadii.full,
  },
  flexiblePillText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  routeBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  pipStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pipStatusTextCol: {
    flex: 1,
    gap: 2,
  },
  pipStatusTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 16,
    color: '#FFFFFF',
  },
  pipStatusHint: {
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  posterOpenDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  posterOpenMeta: {
    flex: 1,
    gap: 2,
  },
  deleteDockBtn: {
    paddingHorizontal: 18,
  },
  stopsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stopText: {
    flex: 1,
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  stopRight: {
    textAlign: 'right',
  },
  risingSheet: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
    borderTopLeftRadius: RunnaRadii.xl,
    borderTopRightRadius: RunnaRadii.xl,
    paddingHorizontal: RunnaSpacing.xl,
    paddingTop: 22,
    paddingBottom: 32,
    gap: 18,
  },
  textBlock: {
    gap: 8,
  },
  taskTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 21,
    color: RunnaColors.ink,
    lineHeight: 27,
  },
  taskBody: {
    fontFamily: RunnaFonts.body,
    fontSize: 15.5,
    color: RunnaColors.slate,
    lineHeight: 23,
  },
  proofCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: RunnaColors.skySoft,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: RunnaColors.aqua,
    borderRadius: 16,
    padding: 14,
  },
  proofIcon: {
    marginTop: 2,
  },
  proofTextCol: {
    flex: 1,
    gap: 2,
  },
  proofTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14,
    color: RunnaColors.sky,
  },
  proofDesc: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13.5,
    color: RunnaColors.ink,
    lineHeight: 19,
  },
  proofPhotoBlock: {
    gap: 10,
  },
  proofPhotoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proofPhotoLabel: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14,
    color: RunnaColors.successText,
  },
  proofImage: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: RunnaColors.surfaceMuted,
  },
  peopleStack: {
    gap: 10,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: RunnaColors.paper,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  personLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  personMeta: {
    flex: 1,
    gap: 2,
  },
  personName: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14.5,
    color: RunnaColors.ink,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12.5,
    color: RunnaColors.sky,
  },
  runnerRoleText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 12.5,
    color: RunnaColors.muted,
  },
  loadingCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tierBadgeText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12,
    color: RunnaColors.slate,
  },
  stickyDock: {
    backgroundColor: RunnaColors.surface,
    borderTopWidth: 1,
    borderTopColor: RunnaColors.outline,
    paddingTop: 12,
    paddingHorizontal: RunnaSpacing.xl,
  },
  fullBtn: {
    width: '100%',
  },
  passiveDockNote: {
    backgroundColor: RunnaColors.paper,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 2,
  },
  passiveDockTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  passiveDockHint: {
    fontFamily: RunnaFonts.body,
    fontSize: 12.5,
    color: RunnaColors.muted,
  },
  sheetTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 20,
    color: RunnaColors.ink,
  },
  sheetSummary: {
    backgroundColor: RunnaColors.skySoft,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  sheetRoute: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14.5,
    color: RunnaColors.sky,
  },
  sheetMeta: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13.5,
    color: RunnaColors.slate,
  },
  sheetButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  sheetCancelBtn: {
    flex: 1,
  },
  sheetConfirmBtn: {
    flex: 1.4,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: RunnaColors.dangerSoft,
    borderRadius: 14,
    padding: 14,
  },
  sheetOptionTextCol: {
    flex: 1,
    gap: 2,
  },
  sheetOptionDanger: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14.5,
    color: RunnaColors.danger,
  },
  sheetOptionSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 12.5,
    color: RunnaColors.slate,
  },
});
