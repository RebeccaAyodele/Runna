import { Stack } from 'expo-router';

import { RunnaColors } from '@/constants/theme';

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: RunnaColors.paper },
      }}
    />
  );
}
