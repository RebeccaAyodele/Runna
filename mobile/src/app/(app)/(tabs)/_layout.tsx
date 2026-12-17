import { Tabs } from 'expo-router';
import { ClipboardList, Compass, User } from 'lucide-react-native';

import { RunnaColors, RunnaFonts } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: RunnaColors.coral,
        tabBarInactiveTintColor: RunnaColors.muted,
        tabBarLabelStyle: {
          fontFamily: RunnaFonts.bodySemiBold,
          fontSize: 11,
        },
        tabBarStyle: {
          backgroundColor: RunnaColors.surface,
          borderTopColor: RunnaColors.outline,
        },
      }}
    >
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="my-runs"
        options={{
          title: 'My Runs',
          tabBarIcon: ({ color, size }) => (
            <ClipboardList size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
