import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';

interface AuthScreenShellProps {
  title: string;
  subtitle: string;
  showBack?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthScreenShell({
  title,
  subtitle,
  showBack = false,
  children,
  footer,
}: AuthScreenShellProps) {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            {showBack && router.canGoBack() ? (
              <Pressable
                onPress={() => router.back()}
                style={styles.backButton}
                accessibilityLabel="Go back"
                hitSlop={8}
              >
                <ArrowLeft size={20} color={RunnaColors.ink} />
              </Pressable>
            ) : (
              <View style={styles.brandBadge}>
                <Text style={styles.brandText}>Runna</Text>
              </View>
            )}
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <Card style={styles.card}>{children}</Card>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: RunnaSpacing.lg,
    paddingTop: RunnaSpacing.md,
    paddingBottom: RunnaSpacing.xxl,
    gap: RunnaSpacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadge: {
    backgroundColor: RunnaColors.blueSoft,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  brandText: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 18,
    color: RunnaColors.blue,
  },
  titleBlock: {
    gap: 6,
  },
  title: {
    fontFamily: RunnaFonts.heading,
    fontSize: 28,
    color: RunnaColors.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    color: RunnaColors.slate,
    lineHeight: 21,
  },
  card: {
    gap: RunnaSpacing.md,
  },
  footer: {
    alignItems: 'center',
    paddingTop: RunnaSpacing.xs,
  },
});
