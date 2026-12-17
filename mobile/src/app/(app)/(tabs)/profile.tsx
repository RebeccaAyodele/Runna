import {
  BadgeCheck,
  GraduationCap,
  LogOut,
  Mail,
  Phone,
} from 'lucide-react-native';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import { usePublicProfile } from '@/hooks/useProfile';

const TIER_LABELS = {
  new: 'New to Runna',
  established: 'Established runner',
  trusted: 'Trusted runner',
} as const;

export default function ProfileScreen() {
  const { user, refreshUser, signOut } = useAuth();
  const profileQuery = usePublicProfile(user?.id);

  const postedCount = profileQuery.data?.posted.length ?? 0;
  const runsCount = profileQuery.data?.completed.length ?? 0;

  const handleRefresh = () => {
    void refreshUser();
    void profileQuery.refetch();
  };

  const handleSignOut = () => {
    Alert.alert('Sign out of Runna?', 'You will need to sign in again to post or claim errands.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => void signOut(),
      },
    ]);
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={profileQuery.isRefetching}
            onRefresh={handleRefresh}
            tintColor={RunnaColors.blue}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.identityCard}>
          <Avatar name={user.fullName} uri={user.avatarUrl} size={68} />
          <View style={styles.identityInfo}>
            <Text style={styles.fullName}>{user.fullName}</Text>
            <View style={styles.tierRow}>
              <BadgeCheck size={15} color={RunnaColors.success} />
              <Text style={styles.tierText}>{TIER_LABELS[user.trustTier]}</Text>
            </View>
          </View>
        </Card>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{postedCount}</Text>
            <Text style={styles.statLabel}>Errands posted</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{runsCount}</Text>
            <Text style={styles.statLabel}>Runs claimed</Text>
          </Card>
        </View>

        <Card style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Student account</Text>

          <View style={styles.detailRow}>
            <Mail size={16} color={RunnaColors.blue} />
            <View style={styles.detailTextWrap}>
              <Text style={styles.detailLabel}>School email</Text>
              <Text style={styles.detailValue}>{user.schoolEmail}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <GraduationCap size={16} color={RunnaColors.blue} />
            <View style={styles.detailTextWrap}>
              <Text style={styles.detailLabel}>Matric number</Text>
              <Text style={styles.detailValue}>{user.matricNumber}</Text>
            </View>
          </View>

          {user.phone ? (
            <>
              <View style={styles.divider} />
              <View style={styles.detailRow}>
                <Phone size={16} color={RunnaColors.blue} />
                <View style={styles.detailTextWrap}>
                  <Text style={styles.detailLabel}>Phone</Text>
                  <Text style={styles.detailValue}>{user.phone}</Text>
                </View>
              </View>
            </>
          ) : null}
        </Card>

        <View style={styles.signOutWrap}>
          <Button
            title="Sign out"
            variant="danger"
            onPress={handleSignOut}
          />
          <View style={styles.signOutHintRow}>
            <LogOut size={13} color={RunnaColors.muted} />
            <Text style={styles.signOutHint}>
              Clears your saved session and cached data on this device.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  header: {
    paddingHorizontal: RunnaSpacing.lg,
    paddingTop: RunnaSpacing.sm,
    paddingBottom: RunnaSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
  },
  headerTitle: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 24,
    color: RunnaColors.ink,
    letterSpacing: -0.4,
  },
  scroll: {
    padding: RunnaSpacing.lg,
    gap: RunnaSpacing.md,
    paddingBottom: RunnaSpacing.xxl,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.md,
  },
  identityInfo: {
    flex: 1,
    gap: 4,
  },
  fullName: {
    fontFamily: RunnaFonts.heading,
    fontSize: 20,
    color: RunnaColors.ink,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tierText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    color: RunnaColors.success,
  },
  statsRow: {
    flexDirection: 'row',
    gap: RunnaSpacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: RunnaSpacing.md,
    gap: 4,
  },
  statValue: {
    fontFamily: RunnaFonts.headingExtraBold,
    fontSize: 24,
    color: RunnaColors.blue,
  },
  statLabel: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
  detailsCard: {
    gap: RunnaSpacing.md,
  },
  sectionTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 16,
    color: RunnaColors.ink,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.md,
  },
  detailTextWrap: {
    flex: 1,
    gap: 2,
  },
  detailLabel: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
  detailValue: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: RunnaColors.outline,
  },
  signOutWrap: {
    paddingTop: RunnaSpacing.sm,
    gap: RunnaSpacing.sm,
  },
  signOutHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RunnaRadii.md,
  },
  signOutHint: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
});
