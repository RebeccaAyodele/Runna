import { zodResolver } from '@hookform/resolvers/zod';
import { type Href, useRouter } from 'expo-router';
import { ArrowLeft, Info } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormAlert } from '@/components/ui/FormAlert';
import { TextField } from '@/components/ui/TextField';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useCreateTask } from '@/hooks/useTasks';
import {
  createTaskSchema,
  parsePriceInput,
  type CreateTaskFormValues,
} from '@/utils/validation';

type DeadlineOption = 'none' | '2h' | '6h' | 'tomorrow';

const DEADLINE_OPTIONS: { key: DeadlineOption; label: string }[] = [
  { key: 'none', label: 'No deadline' },
  { key: '2h', label: 'In 2 hours' },
  { key: '6h', label: 'In 6 hours' },
  { key: 'tomorrow', label: 'Tomorrow 6pm' },
];

function resolveDeadlineIso(option: DeadlineOption): string | undefined {
  if (option === 'none') return undefined;
  const now = new Date();
  if (option === '2h') {
    return new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  }
  if (option === '6h') {
    return new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString();
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(18, 0, 0, 0);
  return tomorrow.toISOString();
}

export default function NewTaskScreen() {
  const router = useRouter();
  const { isConnected } = useNetworkStatus();
  const createTaskMutation = useCreateTask();
  const [deadlineOption, setDeadlineOption] = useState<DeadlineOption>('none');
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      locationName: '',
      proofRequirement: '',
      taskPrice: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    if (!isConnected) {
      setServerError('You are offline. Reconnect to post an errand.');
      return;
    }

    try {
      const created = await createTaskMutation.mutateAsync({
        title: values.title.trim(),
        description: values.description.trim(),
        locationName: values.locationName.trim(),
        proofRequirement: values.proofRequirement.trim(),
        taskPrice: parsePriceInput(values.taskPrice),
        deadlineAt: resolveDeadlineIso(deadlineOption),
      });
      router.replace(`/(app)/tasks/${created.task.id}` as Href);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Unable to post errand. Please try again.'
      );
    }
  });

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityLabel="Go back"
            hitSlop={8}
          >
            <ArrowLeft size={20} color={RunnaColors.ink} />
          </Pressable>
          <Text style={styles.headerTitle}>Post an errand</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card style={styles.card}>
            <FormAlert message={serverError} />

            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="What do you need done?"
                  placeholder="e.g. Print & submit assignment at White House"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.title?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Details"
                  placeholder="Include pickup spot, drop-off point, and any special instructions."
                  multiline
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="locationName"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Campus location"
                  placeholder="e.g. Moremi Hall -> Computer Building"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.locationName?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="proofRequirement"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="What counts as proof?"
                  placeholder="e.g. Photo of stamped submission slip"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.proofRequirement?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="taskPrice"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Task fee (₦)"
                  placeholder="1000"
                  keyboardType="number-pad"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  hint="Whole Naira amount between ₦100 and ₦100,000"
                  error={errors.taskPrice?.message}
                />
              )}
            />

            <View style={styles.deadlineSection}>
              <Text style={styles.label}>Deadline (optional)</Text>
              <View style={styles.chipsRow}>
                {DEADLINE_OPTIONS.map((opt) => {
                  const selected = opt.key === deadlineOption;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => setDeadlineOption(opt.key)}
                      style={[styles.chip, selected && styles.chipSelected]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.infoBox}>
              <Info size={16} color={RunnaColors.blue} />
              <Text style={styles.infoText}>
                Open errands appear immediately on the campus feed for verified
                OAU students to claim.
              </Text>
            </View>

            <Button
              title="Post errand"
              onPress={onSubmit}
              loading={createTaskMutation.isPending}
              disabled={!isConnected}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  flex: {
    flex: 1,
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
  deadlineSection: {
    gap: 8,
  },
  label: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.ink,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: RunnaSpacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RunnaRadii.full,
    backgroundColor: RunnaColors.surfaceMuted,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
  },
  chipSelected: {
    backgroundColor: RunnaColors.blueSoft,
    borderColor: RunnaColors.blue,
  },
  chipText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    color: RunnaColors.slate,
  },
  chipTextSelected: {
    fontFamily: RunnaFonts.bodySemiBold,
    color: RunnaColors.blue,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: RunnaSpacing.sm,
    backgroundColor: RunnaColors.blueMist,
    borderRadius: RunnaRadii.md,
    padding: RunnaSpacing.md,
  },
  infoText: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: RunnaColors.slate,
    lineHeight: 18,
  },
});
