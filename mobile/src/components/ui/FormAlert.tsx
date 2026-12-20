import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaSpacing,
} from '@/constants/theme';

interface FormAlertProps {
  message: string | null | undefined;
  tone?: 'error' | 'success' | 'info';
}

export function FormAlert({ message, tone = 'error' }: FormAlertProps) {
  if (!message) return null;

  const palette =
    tone === 'success'
      ? { fg: RunnaColors.success, Icon: CheckCircle2 }
      : tone === 'info'
        ? { fg: RunnaColors.sky, Icon: Info }
        : { fg: RunnaColors.danger, Icon: AlertCircle };

  const Icon = palette.Icon;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Icon size={17} color={palette.fg} />
      <Text style={[styles.text, { color: palette.fg }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.sm,
    paddingVertical: 2,
  },
  text: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
  },
});
