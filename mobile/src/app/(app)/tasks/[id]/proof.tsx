import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { type Href, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Camera, Image as ImageIcon, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useCompleteTask, useTaskDetail } from '@/hooks/useTasks';
import { triggerSuccessHaptic } from '@/utils/haptics';
import { MAX_PROOF_PHOTO_BYTES } from '@/utils/validation';

interface SelectedPhoto {
  uri: string;
  name: string;
  type: string;
}

export default function ProofUploadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { isConnected } = useNetworkStatus();
  const taskQuery = useTaskDetail(id);
  const completeMutation = useCompleteTask();

  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (taskQuery.isLoading) {
    return (
      <View style={[styles.loadingRoot, { paddingTop: insets.top }]}>
        <LoadingState label="Loading errand…" />
      </View>
    );
  }

  const task = taskQuery.data;
  if (taskQuery.isError || !task) {
    return (
      <View style={[styles.loadingRoot, { paddingTop: insets.top }]}>
        <ErrorState
          message={taskQuery.error?.message ?? 'Errand not found.'}
          onRetry={() => void taskQuery.refetch()}
        />
      </View>
    );
  }

  const isDoer = Boolean(user?.id && task.doer?.id === user.id);
  if (!isDoer || task.status !== 'in_progress') {
    return <Redirect href={`/(app)/tasks/${task.id}` as Href} />;
  }

  const handleAsset = (asset: ImagePicker.ImagePickerAsset) => {
    setErrorMsg(null);
    if (asset.fileSize && asset.fileSize > MAX_PROOF_PHOTO_BYTES) {
      setErrorMsg('Photo must be 10 MB or smaller.');
      return;
    }

    const mimeType = asset.mimeType ?? 'image/jpeg';
    if (!mimeType.startsWith('image/')) {
      setErrorMsg('Please select a valid image file.');
      return;
    }

    const ext = mimeType.split('/')[1] || 'jpg';
    setPhoto({
      uri: asset.uri,
      name: asset.fileName ?? `proof-${Date.now()}.${ext}`,
      type: mimeType,
    });
  };

  const pickFromCamera = async () => {
    setErrorMsg(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setErrorMsg('Camera permission is required to capture proof.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      handleAsset(result.assets[0]);
    }
  };

  const pickFromLibrary = async () => {
    setErrorMsg(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setErrorMsg('Photo library permission is required to choose a photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      handleAsset(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!photo) {
      setErrorMsg('Take or choose a proof photo before submitting.');
      return;
    }
    if (!isConnected) {
      setErrorMsg('You are offline. Reconnect to upload proof.');
      return;
    }

    setErrorMsg(null);
    try {
      await completeMutation.mutateAsync({
        taskId: task.id,
        photo,
      });
      triggerSuccessHaptic();
      router.replace(`/(app)/tasks/${task.id}` as Href);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Failed to upload proof. Please try again.'
      );
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scrollBg}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 8, 20) },
          ]}
        >
          <View style={styles.navRow}>
            <Pressable
              onPress={() => router.back()}
              style={styles.closeBtn}
              accessibilityLabel="Close"
              hitSlop={8}
            >
              <X size={19} color="#FFFFFF" />
            </Pressable>
            <Text style={styles.headerTitle}>Submit Proof</Text>
            <View style={styles.closeSpacer} />
          </View>
          <Text style={styles.headerTaskTitle} numberOfLines={2}>
            {task.title}
          </Text>
        </View>

        <View style={styles.risingSheet}>
          <View style={styles.reqCallout}>
            <Camera size={18} color={RunnaColors.sky} />
            <View style={styles.reqTextCol}>
              <Text style={styles.reqTitle}>Required by poster</Text>
              <Text style={styles.reqBody}>{task.proofRequirement}</Text>
            </View>
          </View>

          <FormAlert message={errorMsg} />

          {photo ? (
            <Image
              source={{ uri: photo.uri }}
              style={styles.previewImage}
              contentFit="cover"
            />
          ) : (
            <Pressable
              onPress={() => void pickFromCamera()}
              style={styles.capturePrompt}
            >
              <View style={styles.cameraCircle}>
                <Camera size={28} color={RunnaColors.sky} />
              </View>
              <Text style={styles.captureTitle}>Tap to open camera</Text>
              <Text style={styles.captureSub}>
                Clear photo up to 10 MB · JPEG or PNG
              </Text>
            </Pressable>
          )}

          <View style={styles.pickerRow}>
            <Pressable
              onPress={() => void pickFromCamera()}
              style={styles.pickerBtn}
            >
              <Camera size={17} color={RunnaColors.sky} />
              <Text style={styles.pickerBtnText}>
                {photo ? 'Retake photo' : 'Take photo'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => void pickFromLibrary()}
              style={styles.pickerBtn}
            >
              <ImageIcon size={17} color={RunnaColors.sky} />
              <Text style={styles.pickerBtnText}>From gallery</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.stickyDock,
          { paddingBottom: Math.max(insets.bottom + 8, 14) },
        ]}
      >
        <Button
          title="Submit proof & complete"
          onPress={() => void handleSubmit()}
          loading={completeMutation.isPending}
          disabled={!photo || !isConnected}
          style={styles.fullBtn}
        />
      </View>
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
  scrollBg: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: RunnaColors.sky,
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 22,
    gap: 12,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeSpacer: {
    width: 38,
    height: 38,
  },
  headerTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 15.5,
    color: '#FFFFFF',
  },
  headerTaskTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 20,
    color: '#FFFFFF',
    lineHeight: 26,
  },
  risingSheet: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
    borderTopLeftRadius: RunnaRadii.xl,
    borderTopRightRadius: RunnaRadii.xl,
    paddingHorizontal: RunnaSpacing.xl,
    paddingTop: 22,
    paddingBottom: 32,
    gap: 16,
  },
  reqCallout: {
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
  reqTextCol: {
    flex: 1,
    gap: 2,
  },
  reqTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 13.5,
    color: RunnaColors.sky,
  },
  reqBody: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 14,
    color: RunnaColors.ink,
    lineHeight: 20,
  },
  previewImage: {
    width: '100%',
    height: 250,
    borderRadius: 18,
    backgroundColor: RunnaColors.surfaceMuted,
  },
  capturePrompt: {
    height: 220,
    borderRadius: 20,
    backgroundColor: RunnaColors.paper,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cameraCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: RunnaColors.skyPill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  captureTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 17,
    color: RunnaColors.ink,
  },
  captureSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 14,
    backgroundColor: RunnaColors.skySoft,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.25)',
  },
  pickerBtnText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 13.5,
    color: RunnaColors.sky,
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
});
