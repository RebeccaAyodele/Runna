import { Stack } from 'expo-router';

import { RunnaColors } from '@/constants/theme';

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: RunnaColors.paper },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="tasks/new"
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen name="tasks/[id]/index" />
      <Stack.Screen
        name="tasks/[id]/proof"
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack>
  );
}
