import { useRouter } from 'expo-router';
import { Camera, MapPin, ShieldCheck, Zap } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RouteTrack } from '@/components/RouteTrack';
import { Button } from '@/components/ui/Button';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import { triggerSelectionHaptic } from '@/utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlide {
  key: string;
  eyebrow: string;
  title: string;
  description: string;
  badgeText: string;
  routeFrom: string;
  routeTo: string;
  Icon: typeof Zap;
}

const SLIDES: OnboardingSlide[] = [
  {
    key: 'errands',
    eyebrow: 'OAU CAMPUS MARKETPLACE',
    title: 'Campus errands, handled.',
    description:
      'Post printing, parcel pickups, food runs, or queueing — and set a fair Naira reward.',
    badgeText: '₦1,500',
    routeFrom: 'Moremi Hall',
    routeTo: 'White House',
    Icon: Zap,
  },
  {
    key: 'verified',
    eyebrow: 'TRUSTED BY STUDENTS',
    title: 'Verified OAU students only.',
    description:
      'Every poster and runner verifies with an official @oauife.edu.ng email and matric number.',
    badgeText: 'Verified',
    routeFrom: 'Main Gate',
    routeTo: 'Fajuyi Hall',
    Icon: ShieldCheck,
  },
  {
    key: 'proof',
    eyebrow: 'CLEAR FULFILLMENT',
    title: 'Photo proof before you confirm.',
    description:
      'Follow every step from Open to Confirmed, with required photo proof before completion.',
    badgeText: 'Proof ✓',
    routeFrom: 'New Buka',
    routeTo: 'Angola Hall',
    Icon: Camera,
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (next !== activeIndex && next >= 0 && next < SLIDES.length) {
      triggerSelectionHaptic();
      setActiveIndex(next);
    }
  };

  return (
    <View style={styles.root}>
      {/* Cerulean Sky Hero Top */}
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top + 12, 24) },
        ]}
      >
        <Text style={styles.wordmark}>Runna</Text>
        <View style={styles.campusBadge}>
          <MapPin size={12} color={RunnaColors.yellowGlow} />
          <Text style={styles.campusText}>OAU Ile-Ife</Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        style={styles.pager}
        renderItem={({ item }) => {
          const Icon = item.Icon;
          return (
            <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
              {/* Visual Route Card Illustration */}
              <View style={styles.visualCard}>
                <View style={styles.visualTopRow}>
                  <View style={styles.iconCircle}>
                    <Icon size={20} color={RunnaColors.ink} />
                  </View>
                  <View style={styles.visualBadge}>
                    <Text style={styles.visualBadgeText}>{item.badgeText}</Text>
                  </View>
                </View>

                <RouteTrack variant="onHero" style={styles.visualTrack} />

                <View style={styles.visualStops}>
                  <Text style={styles.stopLabel}>A · {item.routeFrom}</Text>
                  <Text style={styles.stopLabel}>B · {item.routeTo}</Text>
                </View>
              </View>

              <Text style={styles.eyebrow}>{item.eyebrow}</Text>
              <Text style={styles.slideTitle}>{item.title}</Text>
              <Text style={styles.slideDesc}>{item.description}</Text>
            </View>
          );
        }}
      />

      {/* Pagination Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((s, idx) => {
          const active = idx === activeIndex;
          return (
            <Pressable
              key={s.key}
              onPress={() => {
                triggerSelectionHaptic();
                setActiveIndex(idx);
                listRef.current?.scrollToIndex({ index: idx, animated: true });
              }}
              hitSlop={8}
              accessibilityLabel={`Slide ${idx + 1}`}
            >
              <View style={[styles.dot, active && styles.dotActive]} />
            </Pressable>
          );
        })}
      </View>

      {/* Rising White Action Sheet */}
      <View
        style={[
          styles.bottomSheet,
          { paddingBottom: Math.max(insets.bottom + 18, 28) },
        ]}
      >
        <Button
          title="Get started"
          onPress={() => router.push('/(auth)/sign-up')}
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
  },
  topBar: {
    paddingHorizontal: RunnaSpacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 24,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  campusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.45)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RunnaRadii.full,
  },
  campusText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12,
    color: RunnaColors.yellowGlow,
  },
  pager: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: RunnaSpacing.xl,
    gap: 10,
  },
  visualCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 22,
    padding: 18,
    gap: 14,
    marginBottom: 14,
  },
  visualTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: RunnaColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visualBadge: {
    backgroundColor: RunnaColors.coral,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RunnaRadii.full,
  },
  visualBadgeText: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 14,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  visualTrack: {
    marginVertical: 2,
  },
  visualStops: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stopLabel: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  eyebrow: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 11.5,
    letterSpacing: 0.8,
    color: RunnaColors.yellowGlow,
  },
  slideTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 30,
    lineHeight: 35,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  slideDesc: {
    fontFamily: RunnaFonts.body,
    fontSize: 15.5,
    lineHeight: 22,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  dotActive: {
    width: 24,
    backgroundColor: RunnaColors.yellow,
  },
  bottomSheet: {
    backgroundColor: RunnaColors.surface,
    borderTopLeftRadius: RunnaRadii.xl,
    borderTopRightRadius: RunnaRadii.xl,
    paddingHorizontal: RunnaSpacing.xl,
    paddingTop: 22,
    gap: 10,
  },
});
