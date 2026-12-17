import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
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
      ? { bg: RunnaColors.successSoft, fg: RunnaColors.success, Icon: CheckCircle2 }
      : tone === 'info'
        ? { bg: RunnaColors.blueSoft, fg: RunnaColors.blue, Icon: Info }
        : { bg: RunnaColors.dangerSoft, fg: RunnaColors.danger, Icon: AlertCircle };

  const Icon = palette.Icon;

  return (
    <View
      style={[styles.container, { backgroundColor: palette.bg, borderColor: palette.fg }]}
      accessibilityRole="alert"
    >
      <Icon size={18} color={palette.fg} />
      <Text style={[styles.text, { color: palette.fg }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.sm,
    paddingHorizontal: RunnaSpacing.md,
    paddingVertical: RunnaSpacing.sm + 2,
    borderRadius: RunnaRadii.md,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
  },
});
