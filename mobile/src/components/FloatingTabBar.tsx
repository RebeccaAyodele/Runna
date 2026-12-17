import { type Href, usePathname, useRouter } from 'expo-router';
import { ClipboardList, Compass, Plus, User } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaShadows,
} from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import {
  triggerLightImpact,
  triggerSelectionHaptic,
} from '@/utils/haptics';

const TABS: {
  key: string;
  label: string;
  href: Href;
  match: string;
  Icon: typeof Compass;
}[] = [
  {
    key: 'explore',
    label: 'Explore',
    href: '/(app)/(tabs)/explore',
    match: '/explore',
    Icon: Compass,
  },
  {
    key: 'my-runs',
    label: 'My Runs',
    href: '/(app)/(tabs)/my-runs',
    match: '/my-runs',
    Icon: ClipboardList,
  },
  {
    key: 'profile',
    label: 'Profile',
    href: '/(app)/(tabs)/profile',
    match: '/profile',
    Icon: User,
  },
];

export function FloatingTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { isConnected } = useNetworkStatus();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { bottom: Math.max(insets.bottom + 8, 16) },
      ]}
    >
      <View style={styles.pillNav}>
        {TABS.map((tab) => {
          const isFocused = pathname === tab.match || pathname.endsWith(tab.match);
          const Icon = tab.Icon;

          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (!isFocused) {
                  triggerSelectionHaptic();
                  router.navigate(tab.href);
                }
              }}
              style={[styles.tab, isFocused && styles.tabActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={tab.label}
            >
              <Icon
                size={18}
                color={isFocused ? '#FFFFFF' : RunnaColors.muted}
                strokeWidth={isFocused ? 2.4 : 1.9}
              />
              <Text style={[styles.label, isFocused && styles.labelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {isConnected ? (
        <Pressable
          onPress={() => {
            triggerLightImpact();
            router.push('/(app)/tasks/new');
          }}
          android_ripple={{ color: 'rgba(255, 255, 255, 0.25)' }}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          accessibilityRole="button"
          accessibilityLabel="Post an errand"
        >
          <Plus size={25} color="#FFFFFF" strokeWidth={2.5} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pillNav: {
    flex: 1,
    height: 60,
    backgroundColor: RunnaColors.surface,
    borderRadius: RunnaRadii.full,
    padding: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.09)',
    ...RunnaShadows.floatingNav,
  },
  tab: {
    flex: 1,
    height: 48,
    borderRadius: RunnaRadii.full,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabActive: {
    backgroundColor: RunnaColors.sky,
  },
  label: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 11,
    color: RunnaColors.muted,
  },
  labelActive: {
    color: '#FFFFFF',
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: RunnaColors.sky,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...RunnaShadows.buttonPrimary,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
});
