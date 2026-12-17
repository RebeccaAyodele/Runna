import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { RunnaColors, RunnaFonts } from '@/constants/theme';

interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ name, uri, size = 36 }: AvatarProps) {
  const borderRadius = size / 2;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size, borderRadius }]}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius },
      ]}
    >
      <Text style={[styles.initials, { fontSize: Math.max(11, Math.round(size * 0.36)) }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: RunnaColors.surfaceMuted,
  },
  fallback: {
    backgroundColor: RunnaColors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: RunnaFonts.heading,
    color: RunnaColors.blue,
  },
});
