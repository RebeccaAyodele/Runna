import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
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

const TAB_CONFIG: Record<
  string,
  { label: string; Icon: typeof Compass }
> = {
  explore: { label: 'Explore', Icon: Compass },
  'my-runs': { label: 'My Runs', Icon: ClipboardList },
  profile: { label: 'Profile', Icon: User },
};

export function FloatingTabBar({
  state,
  navigation,
}: BottomTabBarProps) {
  const router = useRouter();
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
        {state.routes.map((route, index) => {
          const cfg = TAB_CONFIG[route.name];
          if (!cfg) return null;

          const isFocused = state.index === index;
          const Icon = cfg.Icon;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              triggerSelectionHaptic();
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={[styles.tab, isFocused && styles.tabActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={cfg.label}
            >
              <Icon
                size={18}
                color={isFocused ? '#FFFFFF' : RunnaColors.muted}
                strokeWidth={isFocused ? 2.4 : 1.9}
              />
              <Text style={[styles.label, isFocused && styles.labelActive]}>
                {cfg.label}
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
