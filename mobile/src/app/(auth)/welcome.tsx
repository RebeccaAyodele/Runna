import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Camera,
  Check,
  ChevronLeft,
  FileText,
  Package,
  Utensils,
  Zap,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import {
  triggerLightImpact,
  triggerSelectionHaptic,
} from '@/utils/haptics';

const PIP_WAVE = require('@/assets/images/pip-wave.png');
const PIP_CARRY = require('@/assets/images/pip-carry.png');
const PIP_CELEBRATE = require('@/assets/images/pip-celebrate.png');

type GoalOption = 'run' | 'post' | 'both';

const GOAL_OPTIONS: { key: GoalOption; label: string }[] = [
  { key: 'run', label: 'Run errands & earn on campus' },
  { key: 'post', label: 'Post errands & save time' },
  { key: 'both', label: 'Both — post and run errands' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goal, setGoal] = useState<GoalOption>('run');

  if (step === 1) {
    return (
      <View
        style={[
          styles.whiteRoot,
          {
            paddingTop: Math.max(insets.top + 14, 26),
            paddingBottom: Math.max(insets.bottom + 18, 28),
          },
        ]}
      >
        <Text style={styles.wordmark}>runna</Text>

        {/* Orbital Welcome Centerpiece */}
        <View style={styles.orbitalStage}>
          <View style={styles.outerRing} />
          <View style={styles.innerRing} />

          {/* Orbiting Campus Errand Nodes */}
          <View style={[styles.orbitNode, styles.nodeTop, styles.nodeCoral]}>
            <Package size={17} color={RunnaColors.coral} />
          </View>
          <View style={[styles.orbitNode, styles.nodeTopRight, styles.nodeSky]}>
            <FileText size={16} color={RunnaColors.sky} />
          </View>
          <View style={[styles.orbitNode, styles.nodeLeft, styles.nodeYellow]}>
            <Utensils size={16} color={RunnaColors.yellowText} />
          </View>
          <View style={[styles.orbitNode, styles.nodeBottomRight, styles.nodeGreen]}>
            <Check size={17} color={RunnaColors.successText} strokeWidth={2.6} />
          </View>
          <View style={[styles.orbitNode, styles.nodeBottomLeft, styles.nodeSky]}>
            <Camera size={16} color={RunnaColors.sky} />
          </View>
          <View style={[styles.orbitNode, styles.nodeBottom, styles.nodeYellow]}>
            <Zap size={16} color={RunnaColors.yellowText} />
          </View>

          <View style={styles.centerHero}>
            <Image
              source={PIP_CARRY}
              style={styles.orbitalMascot}
              contentFit="contain"
            />
            <Text style={styles.welcomeTitle}>Welcome to Runna</Text>
            <Text style={styles.welcomeSub}>
              Campus errands, handled by verified OAU students!
            </Text>
          </View>
        </View>

        <View style={styles.bottomButtons}>
          <Button
            title="Get Started"
            onPress={() => {
              triggerLightImpact();
              setStep(2);
            }}
          />
          <Button
            title="I already have an account"
            variant="outline"
            onPress={() => router.push('/(auth)/sign-in')}
          />
        </View>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={styles.skyRoot}>
        <View
          style={[
            styles.skyHeaderRow,
            { paddingTop: Math.max(insets.top + 8, 20) },
          ]}
        >
          <Pressable
            onPress={() => setStep(1)}
            style={styles.skyBackBtn}
            accessibilityLabel="Back"
            hitSlop={10}
          >
            <ChevronLeft size={24} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.skyStage}>
          <View style={styles.cloudLeft} />
          <View style={styles.cloudRight} />
          <Image
            source={PIP_CELEBRATE}
            style={styles.heroMascot}
            contentFit="contain"
          />
        </View>

        <View
          style={[
            styles.risingWhiteSheet,
            { paddingBottom: Math.max(insets.bottom + 18, 28) },
          ]}
        >
          <Text style={styles.heroSheetTitle}>Built for OAU{'\n'}students!</Text>
          <Text style={styles.heroSheetSub}>
            Verified @oauife.edu.ng accounts, clear photo proof, and fast campus
            runs.
          </Text>
          <Button
            title="Let’s Go"
            onPress={() => {
              triggerLightImpact();
              setStep(3);
            }}
            style={styles.letsGoBtn}
          />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.whiteRoot,
        {
          paddingTop: Math.max(insets.top + 10, 20),
          paddingBottom: Math.max(insets.bottom + 18, 28),
        },
      ]}
    >
      <View style={styles.progressHeader}>
        <Pressable
          onPress={() => setStep(2)}
          style={styles.backIconBtn}
          accessibilityLabel="Back"
          hitSlop={10}
        >
          <ChevronLeft size={24} color={RunnaColors.ink} />
        </Pressable>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <View style={styles.questionBody}>
        <Image source={PIP_WAVE} style={styles.smallMascot} contentFit="contain" />
        <Text style={styles.questionTitle}>
          What brings you{'\n'}to Runna?
        </Text>

        <View style={styles.optionsList}>
          {GOAL_OPTIONS.map((opt) => {
            const selected = goal === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  triggerSelectionHaptic();
                  setGoal(opt.key);
                }}
                style={[
                  styles.optionCard,
                  selected && styles.optionCardSelected,
                ]}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    selected && styles.optionLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.bottomButtons}>
        <Button
          title="Next"
          onPress={() => {
            triggerLightImpact();
            router.push('/(auth)/sign-up');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  whiteRoot: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
    paddingHorizontal: RunnaSpacing.xl,
    justifyContent: 'space-between',
  },
  wordmark: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 28,
    color: RunnaColors.ink,
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  orbitalStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: 310,
    height: 310,
    borderRadius: 155,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: '#DCE6F2',
  },
  innerRing: {
    position: 'absolute',
    width: 224,
    height: 224,
    borderRadius: 112,
    borderWidth: 1.2,
    borderColor: '#E8EFF7',
  },
  orbitNode: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCoral: { backgroundColor: RunnaColors.coralSoft },
  nodeSky: { backgroundColor: RunnaColors.skyPill },
  nodeYellow: { backgroundColor: RunnaColors.yellowSoft },
  nodeGreen: { backgroundColor: RunnaColors.successSoft },
  nodeTop: { top: 24 },
  nodeTopRight: { top: 76, right: 26 },
  nodeLeft: { left: 16, top: '46%' },
  nodeBottomRight: { bottom: 64, right: 32 },
  nodeBottomLeft: { bottom: 72, left: 34 },
  nodeBottom: { bottom: 20 },
  centerHero: {
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 6,
  },
  orbitalMascot: {
    width: 96,
    height: 96,
    marginBottom: 4,
  },
  welcomeTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 27,
    color: RunnaColors.ink,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  welcomeSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    color: RunnaColors.slate,
    textAlign: 'center',
    lineHeight: 21,
  },
  bottomButtons: {
    gap: 10,
  },

  /* Step 2: Sky Hero */
  skyRoot: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
  },
  skyHeaderRow: {
    paddingHorizontal: RunnaSpacing.lg,
  },
  skyBackBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skyStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  cloudLeft: {
    position: 'absolute',
    left: -18,
    bottom: -16,
    width: 110,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  cloudRight: {
    position: 'absolute',
    right: -14,
    bottom: -10,
    width: 120,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  heroMascot: {
    width: 210,
    height: 210,
    marginBottom: -12,
    zIndex: 2,
  },
  risingWhiteSheet: {
    backgroundColor: RunnaColors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: RunnaSpacing.xxl,
    paddingTop: 30,
    alignItems: 'center',
    gap: 10,
  },
  heroSheetTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 28,
    lineHeight: 33,
    color: RunnaColors.ink,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  heroSheetSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: RunnaColors.muted,
    textAlign: 'center',
    marginBottom: 14,
  },
  letsGoBtn: {
    width: '100%',
  },

  /* Step 3: Goal Question */
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 16,
  },
  backIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: RunnaRadii.full,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  progressFill: {
    width: '35%',
    height: '100%',
    borderRadius: RunnaRadii.full,
    backgroundColor: RunnaColors.sky,
  },
  questionBody: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
  },
  smallMascot: {
    width: 78,
    height: 78,
    alignSelf: 'center',
  },
  questionTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 26,
    lineHeight: 32,
    color: RunnaColors.ink,
    textAlign: 'center',
    marginBottom: 8,
  },
  optionsList: {
    gap: 12,
  },
  optionCard: {
    width: '100%',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: RunnaColors.surface,
  },
  optionCardSelected: {
    backgroundColor: RunnaColors.skySoft,
    borderColor: RunnaColors.sky,
    borderWidth: 2,
  },
  optionLabel: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 15.5,
    color: RunnaColors.ink,
  },
  optionLabelSelected: {
    fontFamily: RunnaFonts.bodyBold,
    color: RunnaColors.skyDark,
  },
});
