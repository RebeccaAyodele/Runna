import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { type Href, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Camera, Image as ImageIcon } from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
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
import { useCompleteTask, useTaskDetail } from '@/hooks/useTasks';
import { MAX_PROOF_PHOTO_BYTES } from '@/utils/validation';

interface SelectedPhoto {
  uri: string;
  name: string;
  type: string;
}

export default function ProofUploadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useNetworkStatus();
  const taskQuery = useTaskDetail(id);
  const completeMutation = useCompleteTask();

  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (taskQuery.isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <LoadingState label="Loading errand…" />
      </SafeAreaView>
    );
  }

  const task = taskQuery.data;
  if (taskQuery.isError || !task) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorState
          message={taskQuery.error?.message ?? 'Errand not found.'}
          onRetry={() => void taskQuery.refetch()}
        />
      </SafeAreaView>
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
      setErrorMsg('Camera permission is required to take a proof photo.');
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
      setErrorMsg('Photo library permission is required to choose a proof photo.');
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
      setErrorMsg('Select or capture a proof photo before submitting.');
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
        <Text style={styles.headerTitle}>Upload proof</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.card}>
          <Text style={styles.taskTitle}>{task.title}</Text>
          <View style={styles.reqBox}>
            <Text style={styles.reqLabel}>Required proof</Text>
            <Text style={styles.reqText}>{task.proofRequirement}</Text>
          </View>

          <FormAlert message={errorMsg} />

          {photo ? (
            <Image
              source={{ uri: photo.uri }}
              style={styles.preview}
              contentFit="cover"
            />
          ) : (
            <View style={styles.emptyPreview}>
              <Camera size={32} color={RunnaColors.muted} />
              <Text style={styles.emptyPreviewText}>
                No photo selected yet (max 10 MB)
              </Text>
            </View>
          )}

          <View style={styles.pickerRow}>
            <Pressable
              onPress={() => void pickFromCamera()}
              style={styles.pickerBtn}
            >
              <Camera size={18} color={RunnaColors.blue} />
              <Text style={styles.pickerBtnText}>Take photo</Text>
            </Pressable>
            <Pressable
              onPress={() => void pickFromLibrary()}
              style={styles.pickerBtn}
            >
              <ImageIcon size={18} color={RunnaColors.blue} />
              <Text style={styles.pickerBtnText}>Choose photo</Text>
            </Pressable>
          </View>

          <Button
            title="Submit proof & complete"
            onPress={() => void handleSubmit()}
            loading={completeMutation.isPending}
            disabled={!photo || !isConnected}
          />
        </Card>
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
    fontFamily: RunnaFonts.heading,
    fontSize: 18,
    color: RunnaColors.ink,
  },
  headerSpacer: {
    width: 38,
  },
  scroll: {
    padding: RunnaSpacing.lg,
    paddingBottom: RunnaSpacing.xxl,
  },
  card: {
    gap: RunnaSpacing.md,
  },
  taskTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 18,
    color: RunnaColors.ink,
  },
  reqBox: {
    backgroundColor: RunnaColors.blueMist,
    borderRadius: RunnaRadii.md,
    padding: RunnaSpacing.md,
    gap: 4,
  },
  reqLabel: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12,
    color: RunnaColors.blue,
    textTransform: 'uppercase',
  },
  reqText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  preview: {
    width: '100%',
    height: 240,
    borderRadius: RunnaRadii.lg,
    backgroundColor: RunnaColors.surfaceMuted,
  },
  emptyPreview: {
    height: 180,
    borderRadius: RunnaRadii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: RunnaColors.outlineStrong,
    backgroundColor: RunnaColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    gap: RunnaSpacing.sm,
  },
  emptyPreviewText: {
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: RunnaSpacing.sm,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: RunnaRadii.md,
    borderWidth: 1,
    borderColor: RunnaColors.blue,
    backgroundColor: RunnaColors.blueSoft,
  },
  pickerBtnText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14,
    color: RunnaColors.blue,
  },
});
