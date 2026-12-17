import { useRouter } from 'expo-router';
import { ArrowLeft, MapPin } from 'lucide-react-native';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RouteTrack } from '@/components/RouteTrack';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';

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
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollBg}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 10, 22) },
          ]}
        >
          <View style={styles.topRow}>
            {showBack && router.canGoBack() ? (
              <Pressable
                onPress={() => router.back()}
                style={styles.backButton}
                accessibilityLabel="Go back"
                hitSlop={8}
              >
                <ArrowLeft size={20} color="#FFFFFF" />
              </Pressable>
            ) : (
              <Text style={styles.brandWordmark}>Runna</Text>
            )}

            <View style={styles.campusBadge}>
              <MapPin size={12} color={RunnaColors.yellowGlow} />
              <Text style={styles.campusText}>OAU Campus</Text>
            </View>
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <RouteTrack variant="onHero" />
        </View>

        <View
          style={[
            styles.risingSheet,
            { paddingBottom: Math.max(insets.bottom + 24, 36) },
          ]}
        >
          <View style={styles.formStack}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
  },
  scrollBg: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: RunnaColors.sky,
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 24,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandWordmark: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 22,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  campusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.45)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RunnaRadii.full,
  },
  campusText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 12,
    color: RunnaColors.yellowGlow,
  },
  titleBlock: {
    gap: 5,
  },
  title: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: RunnaFonts.body,
    fontSize: 14.5,
    color: 'rgba(255, 255, 255, 0.88)',
    lineHeight: 20,
  },
  risingSheet: {
    flex: 1,
    backgroundColor: RunnaColors.surface,
    borderTopLeftRadius: RunnaRadii.xl,
    borderTopRightRadius: RunnaRadii.xl,
    paddingHorizontal: RunnaSpacing.xl,
    paddingTop: 24,
    justifyContent: 'space-between',
    gap: 20,
  },
  formStack: {
    gap: 15,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 4,
  },
});
