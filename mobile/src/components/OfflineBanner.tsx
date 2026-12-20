import { WifiOff } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export function OfflineBanner() {
  const { isConnected } = useNetworkStatus();
  const insets = useSafeAreaInsets();

  if (isConnected) return null;

  return (
    <View
      style={[styles.banner, { paddingTop: Math.max(insets.top, RunnaSpacing.sm) }]}
      accessibilityRole="alert"
    >
      <WifiOff size={15} color={RunnaColors.slate} />
      <Text style={styles.text}>
        Offline — showing cached campus errands. Actions are paused.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: RunnaSpacing.sm,
    backgroundColor: RunnaColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
    paddingHorizontal: RunnaSpacing.lg,
    paddingBottom: RunnaSpacing.sm,
  },
  text: {
    color: RunnaColors.ink,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 12.5,
  },
});
