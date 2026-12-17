import { Stack } from 'expo-router';

import { RunnaColors } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: RunnaColors.paper },
      }}
    />
  );
}
