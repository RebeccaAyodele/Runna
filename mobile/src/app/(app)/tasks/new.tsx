import { type Href, useRouter } from 'expo-router';
import { ArrowLeft, Clock, MapPin, Minus, Plus, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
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

import { AnimatedPip } from '@/components/AnimatedPip';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { TextField } from '@/components/ui/TextField';
import { suggestOauLocations } from '@/constants/oau-locations';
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

const QUICK_FEES = [
  { value: '500', label: '₦500' },
  { value: '1000', label: '₦1k' },
  { value: '1500', label: '₦1.5k' },
  { value: '2000', label: '₦2k' },
];

const PROOF_PRESETS = ['Receipt photo', 'Stamped slip', 'Drop-off photo'];
const STEP_MINUTES = 30;
const MIN_OFFSET_MINUTES = 30;
const MAX_OFFSET_MINUTES = 72 * 60;

function roundUpToNextHalfHour(base: Date): Date {
  const d = new Date(base.getTime());
  const mins = d.getMinutes();
  const add = mins < 30 ? 30 - mins : 60 - mins;
  d.setMinutes(mins + add, 0, 0);
  return d;
}

function formatDeadlineTarget(date: Date): string {
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow =
    date.getFullYear() === tomorrow.getFullYear() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getDate() === tomorrow.getDate();

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (isToday) return `Today · ${timeStr}`;
  if (isTomorrow) return `Tomorrow · ${timeStr}`;
  const dayStr = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${dayStr} · ${timeStr}`;
}

function buildLocationName(fromLoc: string, toLoc: string): string {
  const from = fromLoc.trim();
  const to = toLoc.trim();
  if (from && to) return `${from} → ${to}`;
  return from || to;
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
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [activeLocField, setActiveLocField] = useState<'from' | 'to' | null>(null);
  const [hasDeadline, setHasDeadline] = useState(false);
  const [deadlineBase] = useState<Date>(() => roundUpToNextHalfHour(new Date()));
  const [deadlineOffsetMins, setDeadlineOffsetMins] = useState(120);
  const [proofRequirement, setProofRequirement] = useState('Drop-off photo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdTaskId, setCreatedTaskId] = useState<string | null>(null);

  const numericFee = parsePriceInput(taskPrice);
  const displayFee =
    Number.isFinite(numericFee) && numericFee > 0 ? numericFee : 0;
  const combinedLocation = buildLocationName(fromLocation, toLocation);

  const fromSuggestions = useMemo(
    () => (activeLocField === 'from' ? suggestOauLocations(fromLocation) : []),
    [activeLocField, fromLocation],
  );
  const toSuggestions = useMemo(
    () => (activeLocField === 'to' ? suggestOauLocations(toLocation) : []),
    [activeLocField, toLocation],
  );

  const deadlineDate = useMemo(() => {
    if (!hasDeadline) return null;
    return new Date(deadlineBase.getTime() + deadlineOffsetMins * 60_000);
  }, [hasDeadline, deadlineBase, deadlineOffsetMins]);

  const deadlineLabel = deadlineDate
    ? formatDeadlineTarget(deadlineDate)
    : 'No deadline';

  const adjustDeadline = (deltaMins: number) => {
    triggerSelectionHaptic();
    setDeadlineOffsetMins((prev) =>
      Math.min(MAX_OFFSET_MINUTES, Math.max(MIN_OFFSET_MINUTES, prev + deltaMins)),
    );
  };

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
    const pr = proofRequirement.trim();
    if (combinedLocation.length < 2 || combinedLocation.length > 100) {
      setErrorMsg('Enter at least a pickup or drop-off location.');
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
        locationName: combinedLocation,
        proofRequirement: proofRequirement.trim(),
        taskPrice: numericFee,
        deadlineAt: deadlineDate ? deadlineDate.toISOString() : undefined,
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
            <View style={[styles.seg, step >= 1 ? styles.segActive : styles.segDim]} />
            <View style={[styles.seg, step >= 2 ? styles.segActive : styles.segDim]} />
            <View style={[styles.seg, step >= 3 ? styles.segActive : styles.segDim]} />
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
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>From (optional)</Text>
                <View style={styles.routeInputBox}>
                  <MapPin size={16} color={RunnaColors.sky} />
                  <TextInput
                    value={fromLocation}
                    onFocus={() => setActiveLocField('from')}
                    onBlur={() => setActiveLocField((cur) => (cur === 'from' ? null : cur))}
                    onChangeText={(v) => {
                      setFromLocation(v);
                      setActiveLocField('from');
                      setErrorMsg(null);
                    }}
                    placeholder="Type a campus spot (optional)"
                    placeholderTextColor={RunnaColors.muted}
                    style={styles.routeTextInput}
                  />
                </View>
                {fromSuggestions.length > 0 ? (
                  <View style={styles.suggestionsBox}>
                    {fromSuggestions.map((loc) => (
                      <Pressable
                        key={loc}
                        onPress={() => {
                          triggerSelectionHaptic();
                          setFromLocation(loc);
                          setActiveLocField(null);
                        }}
                        style={styles.suggestionRow}
                      >
                        <MapPin size={14} color={RunnaColors.sky} />
                        <Text style={styles.suggestionText}>{loc}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>To / location</Text>
                <View style={styles.routeInputBox}>
                  <MapPin size={16} color={RunnaColors.sky} />
                  <TextInput
                    value={toLocation}
                    onFocus={() => setActiveLocField('to')}
                    onBlur={() => setActiveLocField((cur) => (cur === 'to' ? null : cur))}
                    onChangeText={(v) => {
                      setToLocation(v);
                      setActiveLocField('to');
                      setErrorMsg(null);
                    }}
                    placeholder="Start typing OAU location…"
                    placeholderTextColor={RunnaColors.muted}
                    style={styles.routeTextInput}
                  />
                </View>
                {toSuggestions.length > 0 ? (
                  <View style={styles.suggestionsBox}>
                    {toSuggestions.map((loc) => (
                      <Pressable
                        key={loc}
                        onPress={() => {
                          triggerSelectionHaptic();
                          setToLocation(loc);
                          setActiveLocField(null);
                        }}
                        style={styles.suggestionRow}
                      >
                        <MapPin size={14} color={RunnaColors.sky} />
                        <Text style={styles.suggestionText}>{loc}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.deadlineHeaderRow}>
                  <Text style={styles.fieldLabel}>Deadline (optional)</Text>
                  <Pressable
                    onPress={() => {
                      triggerSelectionHaptic();
                      setHasDeadline((prev) => !prev);
                    }}
                    hitSlop={8}
                  >
                    <Text style={styles.deadlineToggleLink}>
                      {hasDeadline ? 'Remove' : '+ Add deadline'}
                    </Text>
                  </Pressable>
                </View>

                {hasDeadline ? (
                  <View style={styles.stepperCard}>
                    <Pressable
                      onPress={() => adjustDeadline(-STEP_MINUTES)}
                      disabled={deadlineOffsetMins <= MIN_OFFSET_MINUTES}
                      style={[
                        styles.stepperBtn,
                        deadlineOffsetMins <= MIN_OFFSET_MINUTES && styles.stepperBtnDisabled,
                      ]}
                      accessibilityLabel="Decrease deadline by 30 minutes"
                    >
                      <Minus size={18} color={RunnaColors.sky} />
                    </Pressable>

                    <View style={styles.stepperCenter}>
                      <Clock size={15} color={RunnaColors.sky} />
                      <Text style={styles.stepperValue}>{deadlineLabel}</Text>
                    </View>

                    <Pressable
                      onPress={() => adjustDeadline(STEP_MINUTES)}
                      disabled={deadlineOffsetMins >= MAX_OFFSET_MINUTES}
                      style={[
                        styles.stepperBtn,
                        deadlineOffsetMins >= MAX_OFFSET_MINUTES && styles.stepperBtnDisabled,
                      ]}
                      accessibilityLabel="Increase deadline by 30 minutes"
                    >
                      <Plus size={18} color={RunnaColors.sky} />
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.noDeadlineBox}>
                    <Clock size={15} color={RunnaColors.muted} />
                    <Text style={styles.noDeadlineText}>
                      No deadline — tap “+ Add deadline” to set a time
                    </Text>
                  </View>
                )}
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
              <Text style={styles.sheetHeading}>Preview</Text>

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
                    {combinedLocation}
                  </Text>
                  <Clock size={13} color={RunnaColors.slate} />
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
            title="Continue"
            onPress={handleNext}
            style={styles.fullBtn}
          />
        ) : step === 2 ? (
          <Button
            title={`Preview · ${formatNaira(displayFee)}`}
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
          <AnimatedPip size={98} variant="celebrate" />
          <Text style={styles.celebrateTitle}>Errand posted</Text>
          <Text style={styles.celebrateSub}>
            Verified OAU runners can now see and claim your errand.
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
    color: 'rgba(255, 255, 255, 0.9)',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  seg: {
    flex: 1,
    height: 5,
    borderRadius: 99,
  },
  segActive: {
    backgroundColor: '#FFFFFF',
  },
  segDim: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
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
  routeInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    borderRadius: RunnaRadii.md,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    paddingHorizontal: 14,
    backgroundColor: RunnaColors.paper,
  },
  routeTextInput: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 14.5,
    color: RunnaColors.ink,
  },
  suggestionsBox: {
    backgroundColor: RunnaColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.paper,
  },
  suggestionText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  deadlineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deadlineToggleLink: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 13,
    color: RunnaColors.sky,
  },
  stepperCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 50,
    borderRadius: RunnaRadii.md,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    backgroundColor: RunnaColors.paper,
    paddingHorizontal: 8,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnDisabled: {
    opacity: 0.4,
  },
  stepperCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperValue: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14.5,
    color: RunnaColors.ink,
  },
  noDeadlineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    borderRadius: RunnaRadii.md,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    backgroundColor: RunnaColors.paper,
    paddingHorizontal: 14,
  },
  noDeadlineText: {
    fontFamily: RunnaFonts.body,
    fontSize: 13.5,
    color: RunnaColors.muted,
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
  chipSoftActive: {
    backgroundColor: RunnaColors.skySoft,
    borderColor: RunnaColors.sky,
  },
  chipText: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.slate,
  },
  chipTextSky: {
    color: RunnaColors.sky,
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
    backgroundColor: '#FFF3E8',
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: RunnaRadii.full,
  },
  previewPriceText: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 14.5,
    color: '#EA580C',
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
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 12.5,
    color: RunnaColors.slate,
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
