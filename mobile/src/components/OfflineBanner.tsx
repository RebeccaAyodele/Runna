import { WifiOff } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export function OfflineBanner() {
  const { isConnected } = useNetworkStatus();

  if (isConnected) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <WifiOff size={16} color="#ffffff" />
      <Text style={styles.text}>
        You’re offline. Showing cached data — actions are paused.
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
    backgroundColor: RunnaColors.ink,
    paddingHorizontal: RunnaSpacing.lg,
    paddingVertical: RunnaSpacing.sm,
  },
  text: {
    color: '#ffffff',
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
  },
});
