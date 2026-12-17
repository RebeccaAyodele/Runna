import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { type ReactNode, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPip } from '@/components/AnimatedPip';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';

const PIP_WAVE = require('@/assets/images/pip-wave.png');

interface AuthScreenShellProps {
  title: string;
  subtitle: string;
  showBack?: boolean;
  progressPct?: number;
  showMascot?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthScreenShell({
  title,
  subtitle,
  showBack = true,
  progressPct,
  showMascot = false,
  children,
  footer,
}: AuthScreenShellProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const clampedPct =
    typeof progressPct === 'number'
      ? Math.min(100, Math.max(0, progressPct))
      : 0;
  const animatedPct = useSharedValue(clampedPct);

  useEffect(() => {
    animatedPct.value = withTiming(clampedPct, {
      duration: 340,
      easing: Easing.out(Easing.cubic),
    });
  }, [animatedPct, clampedPct]);

  const progressFillStyle = useAnimatedStyle(() => ({
    width: `${animatedPct.value}%`,
  }));

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 24, 34),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          {showBack && router.canGoBack() ? (
            <Pressable
              onPress={() => router.back()}
              style={styles.backBtn}
              accessibilityLabel="Go back"
              hitSlop={10}
            >
              <ChevronLeft size={24} color={RunnaColors.ink} />
            </Pressable>
          ) : (
            <View style={styles.backPlaceholder} />
          )}

          {typeof progressPct === 'number' ? (
            <>
              <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, progressFillStyle]} />
              </View>
              <View style={styles.backPlaceholder} />
            </>
          ) : null}
        </View>

        <View style={styles.headerBlock}>
          {showMascot ? (
            <AnimatedPip
              source={PIP_WAVE}
              size={96}
              variant="wave"
              style={styles.mascot}
            />
          ) : null}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <View style={styles.formStack}>{children}</View>

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: RunnaSpacing.xl,
    gap: 20,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 38,
  },
  backBtn: {
    width: 38,
    height: 38,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: 38,
    height: 38,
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
  headerBlock: {
    gap: 6,
  },
  mascot: {
    marginBottom: 4,
  },
  title: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 27,
    lineHeight: 33,
    color: RunnaColors.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: RunnaColors.muted,
  },
  formStack: {
    gap: 15,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingTop: 12,
  },
});
