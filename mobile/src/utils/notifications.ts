import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { registerPushToken, unregisterPushToken } from '@/api/users';
import type { TaskDto } from '@/types/api';

const ACTIVE_RUN_NOTIFICATION_ID = 'runna-active-run';
const ACTIVE_RUN_CHANNEL_ID = 'active-run';
const DEFAULT_CHANNEL_ID = 'default';

let configured = false;

export function configureNotificationBehavior(): void {
  if (configured || Platform.OS === 'web') return;
  configured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureAndroidChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: 'Errand Updates',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 120, 200],
    lightColor: '#0284C7',
  });
  await Notifications.setNotificationChannelAsync(ACTIVE_RUN_CHANNEL_ID, {
    name: 'Active Run',
    importance: Notifications.AndroidImportance.LOW,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

export async function registerPushNotificationsIfPossible(): Promise<void> {
  if (Platform.OS === 'web' || !Device.isDevice) return;

  try {
    await ensureAndroidChannels();

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    const tokenRes = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    if (tokenRes.data) {
      await registerPushToken(tokenRes.data);
    }
  } catch {
    // Expo Go / unconfigured EAS projectId safely no-ops without crashing
  }
}

export async function clearPushTokenOnSignOut(): Promise<void> {
  try {
    await Notifications.dismissNotificationAsync(ACTIVE_RUN_NOTIFICATION_ID);
  } catch {
    // Ignore
  }
  try {
    await unregisterPushToken();
  } catch {
    // Best-effort cleanup
  }
}

export async function syncActiveRunNotification(
  activeTask: TaskDto | null | undefined
): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    if (
      !activeTask ||
      (activeTask.status !== 'claimed' && activeTask.status !== 'in_progress')
    ) {
      await Notifications.dismissNotificationAsync(ACTIVE_RUN_NOTIFICATION_ID);
      await Notifications.cancelScheduledNotificationAsync(ACTIVE_RUN_NOTIFICATION_ID);
      return;
    }

    await ensureAndroidChannels();
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;

    await Notifications.scheduleNotificationAsync({
      identifier: ACTIVE_RUN_NOTIFICATION_ID,
      content: {
        title:
          activeTask.status === 'in_progress'
            ? `Active run: ${activeTask.title}`
            : `Claimed run: ${activeTask.title}`,
        body:
          activeTask.status === 'in_progress'
            ? `${activeTask.locationName} · Tap to upload proof`
            : `${activeTask.locationName} · Tap to start errand`,
        sticky: true,
        autoDismiss: false,
        data: {
          taskId: activeTask.id,
          url: `runna://tasks/${activeTask.id}`,
        },
        ...(Platform.OS === 'android'
          ? { channelId: ACTIVE_RUN_CHANNEL_ID }
          : {}),
      },
      trigger: null,
    });
  } catch {
    // Ignore on unsupported environments
  }
}

export function extractTaskIdFromNotification(
  response: Notifications.NotificationResponse | null | undefined
): string | null {
  const data = response?.notification.request.content.data as
    | { taskId?: unknown; url?: unknown }
    | undefined;
  if (!data) return null;

  if (typeof data.taskId === 'string' && data.taskId.trim()) {
    return data.taskId.trim();
  }
  if (typeof data.url === 'string') {
    const match = /tasks\/([^/?#]+)/i.exec(data.url);
    if (match?.[1]) return match[1];
  }
  return null;
}
