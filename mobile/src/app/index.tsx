import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { AnimatedPip } from '@/components/AnimatedPip';
import { RunnaColors } from '@/constants/theme';

export default function Index() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.skyBoot}>
        <AnimatedPip size={170} variant="wave" />
      </View>
    );
  }

  if (status === 'authenticated') {
    return <Redirect href="/(app)/(tabs)/explore" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}

const styles = StyleSheet.create({
  skyBoot: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
