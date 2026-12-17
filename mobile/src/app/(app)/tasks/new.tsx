import { type Href, useRouter } from 'expo-router';
import { ArrowLeft, Check, Clock, MapPin, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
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
import { formatNaira } from '@/utils/format';
import {
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from '@/utils/haptics';
import {
  MAX_TASK_PRICE,
  MIN_TASK_PRICE,
  parsePriceInput,
} from '@/utils/validation';

type DeadlineOption = '2h' | '6h' | 'tonight' | 'tomorrow' | 'none';

const DEADLINE_OPTIONS: { key: DeadlineOption; label: string }[] = [
  { key: '2h', label: 'In 2 hours' },
  { key: '6h', label: 'In 6 hours' },
  { key: 'tonight', label: 'Tonight 8pm' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'none', label: 'No deadline' },
];

const QUICK_FEES = [
  { value: '500', label: '₦500' },
  { value: '1000', label: '₦1k' },
  { value: '1500', label: '₦1.5k' },
  { value: '2000', label: '₦2k' },
];

const PROOF_PRESETS = ['Receipt photo', 'Stamped slip', 'Drop-off photo'];

function resolveDeadlineIso(option: DeadlineOption): string | undefined {
  if (option === 'none') return undefined;
  const now = new Date();
  if (option === '2h') {
    return new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  }
  if (option === '6h') {
    return new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString();
  }
  if (option === 'tonight') {
    const tonight = new Date(now);
    tonight.setHours(20, 0, 0, 0);
    if (tonight.getTime() <= now.getTime()) {
      tonight.setDate(tonight.getDate() + 1);
    }
    return tonight.toISOString();
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(18, 0, 0, 0);
  return tomorrow.toISOString();
}

export default function NewTaskScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isConnected } = useNetworkStatus();
  const createTaskMutation = useCreateTask();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskPrice, setTaskPrice] = useState('1500');
  const [locationName, setLocationName] = useState('');
  const [deadlineOption, setDeadlineOption] = useState<DeadlineOption>('2h');
  const [proofRequirement, setProofRequirement] = useState('Drop-off photo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdTaskId, setCreatedTaskId] = useState<string | null>(null);

  const numericFee = parsePriceInput(taskPrice);
  const displayFee =
    Number.isFinite(numericFee) && numericFee > 0 ? numericFee : 0;

  const validateStep1 = (): boolean => {
    const t = title.trim();
    const d = description.trim();
    if (t.length < 6 || t.length > 100) {
      setErrorMsg('Title must be between 6 and 100 characters.');
      return false;
    }
    if (d.length < 15 || d.length > 1000) {
      setErrorMsg('Please describe what needs to be done (at least 15 characters).');
      return false;
    }
    if (
      !Number.isInteger(numericFee) ||
      numericFee < MIN_TASK_PRICE ||
      numericFee > MAX_TASK_PRICE
    ) {
      setErrorMsg(
        `Reward must be a whole number between ₦${MIN_TASK_PRICE} and ₦${MAX_TASK_PRICE.toLocaleString('en-US')}.`
      );
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const validateStep2 = (): boolean => {
    const loc = locationName.trim();
    const pr = proofRequirement.trim();
    if (loc.length < 2 || loc.length > 100) {
      setErrorMsg('Enter a clear campus pickup and drop-off route.');
      return false;
    }
    if (pr.length < 5 || pr.length > 200) {
      setErrorMsg('Specify what counts as proof (at least 5 characters).');
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      triggerSelectionHaptic();
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      triggerSelectionHaptic();
      setStep(3);
    }
  };

  const handleBack = () => {
    setErrorMsg(null);
    if (step === 1) {
      router.back();
    } else {
      setStep((prev) => (prev === 3 ? 2 : 1));
    }
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!isConnected) {
      setErrorMsg('You are offline. Reconnect to post an errand.');
      return;
    }
    if (!validateStep1() || !validateStep2()) return;

    try {
      const res = await createTaskMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        locationName: locationName.trim(),
        proofRequirement: proofRequirement.trim(),
        taskPrice: numericFee,
        deadlineAt: resolveDeadlineIso(deadlineOption),
      });
      triggerSuccessHaptic();
      setCreatedTaskId(res.task.id);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to post errand. Please try again.'
      );
    }
  };

  const deadlineLabel =
    DEADLINE_OPTIONS.find((d) => d.key === deadlineOption)?.label ?? 'No deadline';

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollBg}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cerulean Sky Reward Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 8, 20) },
          ]}
        >
          <View style={styles.topRow}>
            <Pressable
              onPress={handleBack}
              style={styles.iconBtn}
              accessibilityLabel={step === 1 ? 'Close' : 'Previous step'}
              hitSlop={8}
            >
              {step === 1 ? (
                <X size={19} color="#FFFFFF" />
              ) : (
                <ArrowLeft size={19} color="#FFFFFF" />
              )}
            </Pressable>
            <Text style={styles.headerTitle}>Post an errand</Text>
            <Text style={styles.stepLabel}>Step {step} of 3</Text>
          </View>

          <View style={styles.progressRow}>
            <View style={[styles.seg, styles.segYellow]} />
            <View
              style={[
                styles.seg,
                step >= 2 ? styles.segAqua : styles.segDim,
              ]}
            />
            <View
              style={[
                styles.seg,
                step >= 3 ? styles.segAqua : styles.segDim,
              ]}
            />
          </View>

          <View style={styles.rewardRow}>
            <View>
              <Text style={styles.rewardCaption}>Errand reward</Text>
              <Text style={styles.rewardMoney}>{formatNaira(displayFee)}</Text>
            </View>
            <View style={styles.quickFeesRow}>
              {QUICK_FEES.map((q) => {
                const active = taskPrice === q.value;
                return (
                  <Pressable
                    key={q.value}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setTaskPrice(q.value);
                    }}
                    style={[
                      styles.feePill,
                      active ? styles.feePillActive : styles.feePillIdle,
                    ]}
                  >
                    <Text style={styles.feePillText}>{q.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Rising White Sheet */}
        <View style={styles.risingSheet}>
          <FormAlert message={errorMsg} />

          {step === 1 ? (
            <>
              <Text style={styles.sheetHeading}>What & reward</Text>
              <TextField
                label="What do you need done?"
                placeholder="e.g. Print & submit CSC 302 lab report"
                value={title}
                onChangeText={(v) => {
                  setTitle(v);
                  setErrorMsg(null);
                }}
              />
              <TextField
                label="Instructions for the runner"
                placeholder="Include pickup spot, drop-off room, and any helpful details."
                multiline
                value={description}
                onChangeText={(v) => {
                  setDescription(v);
                  setErrorMsg(null);
                }}
              />
              <TextField
                label="Custom reward (₦)"
                placeholder="1500"
                keyboardType="number-pad"
                value={taskPrice}
                onChangeText={(v) => {
                  setTaskPrice(v.replace(/[^\d]/g, ''));
                  setErrorMsg(null);
                }}
                hint="Whole Naira amount between ₦100 and ₦100,000"
              />
            </>
          ) : step === 2 ? (
            <>
              <Text style={styles.sheetHeading}>Where, when & proof</Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Campus route</Text>
                <View style={styles.focusedRouteInput}>
                  <MapPin size={17} color={RunnaColors.sky} />
                  <TextInput
                    value={locationName}
                    onChangeText={(v) => {
                      setLocationName(v);
                      setErrorMsg(null);
                    }}
                    placeholder="e.g. Main Gate → Moremi Hall Block B"
                    placeholderTextColor={RunnaColors.muted}
                    style={styles.routeTextInput}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Deadline (optional)</Text>
                <View style={styles.chipsWrap}>
                  {DEADLINE_OPTIONS.map((d) => {
                    const selected = deadlineOption === d.key;
                    return (
                      <Pressable
                        key={d.key}
                        onPress={() => {
                          triggerSelectionHaptic();
                          setDeadlineOption(d.key);
                        }}
                        style={[
                          styles.chip,
                          selected && styles.chipSkyActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            selected && styles.chipTextWhite,
                          ]}
                        >
                          {d.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>What counts as proof?</Text>
                <TextInput
                  value={proofRequirement}
                  onChangeText={(v) => {
                    setProofRequirement(v);
                    setErrorMsg(null);
                  }}
                  placeholder="e.g. Photo at drop-off with porter"
                  placeholderTextColor={RunnaColors.muted}
                  style={styles.paperInput}
                />
                <View style={styles.chipsWrap}>
                  {PROOF_PRESETS.map((preset) => {
                    const selected = proofRequirement.trim() === preset;
                    return (
                      <Pressable
                        key={preset}
                        onPress={() => {
                          triggerSelectionHaptic();
                          setProofRequirement(preset);
                        }}
                        style={[
                          styles.chip,
                          selected && styles.chipSoftActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            selected && styles.chipTextSky,
                          ]}
                        >
                          {preset}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.sheetHeading}>Ready to post?</Text>
              <Text style={styles.reviewSub}>
                Here’s how verified OAU students will see your errand on the
                campus feed:
              </Text>

              <View style={styles.previewTile}>
                <View style={styles.previewTop}>
                  <Text style={styles.previewTitle}>{title.trim()}</Text>
                  <View style={styles.previewPricePill}>
                    <Text style={styles.previewPriceText}>
                      {formatNaira(displayFee)}
                    </Text>
                  </View>
                </View>
                <View style={styles.previewMetaRow}>
                  <MapPin size={14} color={RunnaColors.sky} />
                  <Text style={styles.previewMetaText} numberOfLines={1}>
                    {locationName.trim()}
                  </Text>
                  <Clock size={13} color={RunnaColors.coralText} />
                  <Text style={styles.previewDeadlineText}>{deadlineLabel}</Text>
                </View>
                <View style={styles.previewDivider} />
                <Text style={styles.previewBody}>{description.trim()}</Text>
                <Text style={styles.previewProof}>
                  Required proof: {proofRequirement.trim()}
                </Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View
        style={[
          styles.stickyBar,
          { paddingBottom: Math.max(insets.bottom + 8, 14) },
        ]}
      >
        {step === 1 ? (
          <Button
            title="Continue to route & proof"
            onPress={handleNext}
            style={styles.fullBtn}
          />
        ) : step === 2 ? (
          <Button
            title={`Review & post · ${formatNaira(displayFee)}`}
            onPress={handleNext}
            style={styles.fullBtn}
          />
        ) : (
          <Button
            title={`Post errand · ${formatNaira(displayFee)}`}
            onPress={() => void handleSubmit()}
            loading={createTaskMutation.isPending}
            disabled={!isConnected}
            style={styles.fullBtn}
          />
        )}
      </View>

      {/* Posted Celebration Bottom Sheet */}
      <BottomSheetModal
        visible={Boolean(createdTaskId)}
        onClose={() => {
          const nextId = createdTaskId;
          setCreatedTaskId(null);
          if (nextId) {
            router.replace(`/(app)/tasks/${nextId}` as Href);
          }
        }}
      >
        <View style={styles.celebrateWrap}>
          <View style={styles.celebrateCircle}>
            <Check size={28} color={RunnaColors.sky} strokeWidth={3} />
          </View>
          <Text style={styles.celebrateTitle}>Errand posted!</Text>
          <Text style={styles.celebrateSub}>
            Verified OAU students nearby can now see and claim your errand.
          </Text>
          <Button
            title="View errand"
            onPress={() => {
              const nextId = createdTaskId;
              setCreatedTaskId(null);
              if (nextId) {
                router.replace(`/(app)/tasks/${nextId}` as Href);
              }
            }}
            style={styles.fullBtn}
          />
        </View>
      </BottomSheetModal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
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
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 15.5,
    color: '#FFFFFF',
  },
  stepLabel: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 12.5,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  seg: {
    flex: 1,
    height: 4,
    borderRadius: 99,
  },
  segYellow: {
    backgroundColor: RunnaColors.yellow,
  },
  segAqua: {
    backgroundColor: RunnaColors.aqua,
  },
  segDim: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  rewardCaption: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.82)',
  },
  rewardMoney: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 34,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  quickFeesRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  feePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RunnaRadii.full,
  },
  feePillActive: {
    backgroundColor: RunnaColors.coral,
  },
  feePillIdle: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  feePillText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12,
    color: '#FFFFFF',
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
  sheetHeading: {
    fontFamily: RunnaFonts.heading,
    fontSize: 21,
    color: RunnaColors.ink,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  focusedRouteInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: RunnaRadii.md,
    borderWidth: 1.5,
    borderColor: RunnaColors.sky,
    paddingHorizontal: 14,
    backgroundColor: RunnaColors.surface,
  },
  routeTextInput: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    color: RunnaColors.ink,
  },
  paperInput: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    backgroundColor: RunnaColors.paper,
    paddingHorizontal: 14,
    fontFamily: RunnaFonts.body,
    fontSize: 14.5,
    color: RunnaColors.ink,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RunnaRadii.full,
    borderWidth: 1,
    borderColor: '#D5E4F0',
    backgroundColor: RunnaColors.surface,
  },
  chipSkyActive: {
    backgroundColor: RunnaColors.sky,
    borderColor: RunnaColors.sky,
  },
  chipSoftActive: {
    backgroundColor: RunnaColors.skySoft,
    borderColor: RunnaColors.sky,
  },
  chipText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.slate,
  },
  chipTextWhite: {
    color: '#FFFFFF',
  },
  chipTextSky: {
    color: RunnaColors.sky,
  },
  reviewSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.muted,
    lineHeight: 20,
  },
  previewTile: {
    backgroundColor: RunnaColors.paper,
    borderRadius: RunnaRadii.lg,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    padding: 16,
    gap: 10,
  },
  previewTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  previewTitle: {
    flex: 1,
    fontFamily: RunnaFonts.heading,
    fontSize: 17,
    color: RunnaColors.ink,
  },
  previewPricePill: {
    backgroundColor: RunnaColors.coralSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RunnaRadii.full,
  },
  previewPriceText: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 14.5,
    color: RunnaColors.coralText,
    fontVariant: ['tabular-nums'],
  },
  previewMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewMetaText: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13.5,
    color: RunnaColors.slate,
  },
  previewDeadlineText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12.5,
    color: RunnaColors.coralText,
  },
  previewDivider: {
    height: 1,
    backgroundColor: RunnaColors.outline,
  },
  previewBody: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.slate,
    lineHeight: 20,
  },
  previewProof: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.sky,
  },
  stickyBar: {
    backgroundColor: RunnaColors.surface,
    borderTopWidth: 1,
    borderTopColor: RunnaColors.outline,
    paddingTop: 12,
    paddingHorizontal: RunnaSpacing.xl,
  },
  fullBtn: {
    width: '100%',
  },
  celebrateWrap: {
    alignItems: 'center',
    gap: 10,
  },
  celebrateCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: RunnaColors.skyPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrateTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 21,
    color: RunnaColors.ink,
  },
  celebrateSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 6,
  },
});
