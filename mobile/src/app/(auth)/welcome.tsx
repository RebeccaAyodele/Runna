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
import { useMemo, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPip } from '@/components/AnimatedPip';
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

type GoalOption = 'run' | 'post' | 'both';

const GOAL_OPTIONS: { key: GoalOption; label: string }[] = [
  { key: 'run', label: 'Run errands & earn on campus' },
  { key: 'post', label: 'Post errands & save time' },
  { key: 'both', label: 'Both — post and run errands' },
];

const ORBIT_SIZE = 304;
const ORBIT_RADIUS = ORBIT_SIZE / 2;
const NODE_SIZE = 40;

function orbitPos(angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    left: ORBIT_RADIUS + ORBIT_RADIUS * Math.cos(rad) - NODE_SIZE / 2,
    top: ORBIT_RADIUS + ORBIT_RADIUS * Math.sin(rad) - NODE_SIZE / 2,
  };
}

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goal, setGoal] = useState<GoalOption>('run');

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 18 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx > 60 && step > 1) {
            triggerLightImpact();
            setStep((prev) => (prev === 3 ? 2 : 1));
          } else if (gesture.dx < -60 && step < 3) {
            triggerLightImpact();
            setStep((prev) => (prev === 1 ? 2 : 3));
          }
        },
      }),
    [step],
  );

  const renderStepDots = () => (
    <View style={styles.dotsRow} accessibilityLabel={`Step ${step} of 3`}>
      {([1, 2, 3] as const).map((s) => {
        const active = s === step;
        return (
          <Pressable
            key={s}
            onPress={() => {
              triggerSelectionHaptic();
              setStep(s);
            }}
            hitSlop={8}
            accessibilityLabel={`Go to onboarding step ${s}`}
            style={[styles.dot, active && styles.dotActive]}
          />
        );
      })}
    </View>
  );

  // Step 1: Duolingo-style Cerulean Sky Mascot Hero (first impression)
  if (step === 1) {
    return (
      <View {...swipeResponder.panHandlers} style={styles.skyRoot}>
        <View
          style={[
            styles.skyHeaderRow,
            { paddingTop: Math.max(insets.top + 14, 26) },
          ]}
        />

        <View style={styles.skyStage}>
          <View style={styles.cloudLeftBack} />
          <View style={styles.cloudLeft} />
          <View style={styles.cloudRightBack} />
          <View style={styles.cloudRight} />
          <AnimatedPip
            source={PIP_WAVE}
            size={212}
            variant="wave"
            style={styles.heroMascot}
            accessibilityLabel="Pip waving"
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
          {renderStepDots()}
          <View style={styles.sheetButtons}>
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
      </View>
    );
  }

  // Step 2: Orbital Welcome (nodes pinned accurately on the outer ring perimeter)
  if (step === 2) {
    return (
      <View
        {...swipeResponder.panHandlers}
        style={[
          styles.whiteRoot,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 18, 28),
          },
        ]}
      >
        <View style={styles.orbitalHeader}>
          <Pressable
            onPress={() => setStep(1)}
            style={styles.backIconBtn}
            accessibilityLabel="Back"
            hitSlop={10}
          >
            <ChevronLeft size={24} color={RunnaColors.ink} />
          </Pressable>
          <Text style={styles.wordmark}>runna</Text>
          <View style={styles.backIconBtn} />
        </View>

        <View style={styles.orbitalStage}>
          <View style={styles.orbitalCanvas}>
            <View style={styles.outerRing} />
            <View style={styles.innerRing} />

            {/* 6 orbiting campus errand nodes placed by exact trigonometry on the outer ring */}
            <View style={[styles.orbitNode, orbitPos(-90), styles.nodeCoral]}>
              <Package size={18} color={RunnaColors.coral} />
            </View>
            <View style={[styles.orbitNode, orbitPos(-30), styles.nodeSky]}>
              <FileText size={17} color={RunnaColors.sky} />
            </View>
            <View style={[styles.orbitNode, orbitPos(30), styles.nodeGreen]}>
              <Check size={18} color={RunnaColors.successText} strokeWidth={2.6} />
            </View>
            <View style={[styles.orbitNode, orbitPos(90), styles.nodeYellow]}>
              <Zap size={17} color={RunnaColors.yellowText} />
            </View>
            <View style={[styles.orbitNode, orbitPos(150), styles.nodeSky]}>
              <Camera size={17} color={RunnaColors.sky} />
            </View>
            <View style={[styles.orbitNode, orbitPos(210), styles.nodeYellow]}>
              <Utensils size={17} color={RunnaColors.yellowText} />
            </View>

            <View style={styles.centerHero}>
              <AnimatedPip
                source={PIP_CARRY}
                size={96}
                variant="float"
                accessibilityLabel="Pip carrying a parcel"
              />
              <Text style={styles.welcomeTitle}>Welcome to Runna</Text>
              <Text style={styles.welcomeSub}>
                Campus errands, handled by verified OAU students!
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomButtons}>
          {renderStepDots()}
          <Button
            title="Let’s Go"
            onPress={() => {
              triggerLightImpact();
              setStep(3);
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

  // Step 3: Goal Question (25% progress bar -> Sign Up 50% -> 75% -> Verify 100%)
  return (
    <View
      {...swipeResponder.panHandlers}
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
          <View style={[styles.progressFill, { width: '25%' }]} />
        </View>
        <View style={styles.backIconBtn} />
      </View>

      <View style={styles.questionBody}>
        <AnimatedPip
          source={PIP_WAVE}
          size={118}
          variant="wave"
          style={styles.smallMascot}
          accessibilityLabel="Pip waving"
        />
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
        {renderStepDots()}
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
  orbitalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 26,
    color: RunnaColors.ink,
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  orbitalStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitalCanvas: {
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    position: 'absolute',
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    borderRadius: ORBIT_SIZE / 2,
    borderWidth: 1.4,
    borderStyle: 'dashed',
    borderColor: '#D6E3F1',
  },
  innerRing: {
    position: 'absolute',
    width: 214,
    height: 214,
    borderRadius: 107,
    borderWidth: 1.2,
    borderColor: '#EAF1F8',
  },
  orbitNode: {
    position: 'absolute',
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: RunnaColors.surface,
  },
  nodeCoral: { backgroundColor: RunnaColors.coralSoft },
  nodeSky: { backgroundColor: RunnaColors.skyPill },
  nodeYellow: { backgroundColor: RunnaColors.yellowSoft },
  nodeGreen: { backgroundColor: RunnaColors.successSoft },
  centerHero: {
    alignItems: 'center',
    paddingHorizontal: 46,
    gap: 4,
  },
  welcomeTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 24,
    color: RunnaColors.ink,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginTop: 4,
  },
  welcomeSub: {
    fontFamily: RunnaFonts.body,
    fontSize: 13.5,
    color: RunnaColors.slate,
    textAlign: 'center',
    lineHeight: 19,
  },
  bottomButtons: {
    gap: 10,
  },

  /* Step 1: Sky Hero */
  skyRoot: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
  },
  skyHeaderRow: {
    paddingHorizontal: RunnaSpacing.xl,
  },
  skyStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  cloudLeftBack: {
    position: 'absolute',
    left: 16,
    bottom: 24,
    width: 88,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  cloudLeft: {
    position: 'absolute',
    left: -24,
    bottom: -14,
    width: 124,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
  },
  cloudRightBack: {
    position: 'absolute',
    right: 22,
    bottom: 34,
    width: 92,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  cloudRight: {
    position: 'absolute',
    right: -18,
    bottom: -10,
    width: 132,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
  },
  heroMascot: {
    marginBottom: -10,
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
    marginBottom: 12,
  },
  sheetButtons: {
    width: '100%',
    gap: 10,
  },

  /* Step 3: Goal Question */
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
  },
  backIconBtn: {
    width: 38,
    height: 38,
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
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D5DCE6',
  },
  dotActive: {
    width: 22,
    height: 8,
    borderRadius: 4,
    backgroundColor: RunnaColors.sky,
  },
});
