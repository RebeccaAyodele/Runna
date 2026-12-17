import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';

export default function ExploreScreen() {
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>Welcome, {user?.fullName ?? 'Runner'}</Text>
        <Text style={styles.subtitle}>
          Authenticated as {user?.schoolEmail}. Explore feed arrives in Phase 4.
        </Text>
        <Button title="Sign out" variant="outline" onPress={() => void signOut()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: RunnaSpacing.xl,
    gap: RunnaSpacing.md,
  },
  heading: {
    fontFamily: RunnaFonts.heading,
    fontSize: 24,
    color: RunnaColors.ink,
  },
  subtitle: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.slate,
    lineHeight: 20,
  },
});
