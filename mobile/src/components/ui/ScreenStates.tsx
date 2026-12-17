import { AlertTriangle, Inbox } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={RunnaColors.blue} />
      <Text style={styles.subtitle}>{label}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.center}>
      <View style={styles.iconWrap}>
        <Inbox size={26} color={RunnaColors.blue} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.center}>
      <View style={[styles.iconWrap, styles.iconError]}>
        <AlertTriangle size={26} color={RunnaColors.danger} />
      </View>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.subtitle}>{message}</Text>
      {onRetry ? (
        <Button
          title="Try again"
          variant="secondary"
          onPress={onRetry}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: RunnaSpacing.xl,
    gap: RunnaSpacing.sm,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: RunnaColors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: RunnaSpacing.xs,
  },
  iconError: {
    backgroundColor: RunnaColors.dangerSoft,
  },
  title: {
    fontFamily: RunnaFonts.heading,
    fontSize: 18,
    color: RunnaColors.ink,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
  action: {
    marginTop: RunnaSpacing.sm,
    minWidth: 160,
  },
});
