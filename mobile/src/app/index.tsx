import { Redirect } from 'expo-router';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { RunnaColors } from '@/constants/theme';

export default function Index() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.skyBoot}>
        <Image
          source={require('@/assets/images/pip-wave.png')}
          style={styles.mascot}
          contentFit="contain"
        />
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
  mascot: {
    width: 170,
    height: 170,
  },
});
