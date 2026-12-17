import {
  Check,
  ChevronRight,
  GraduationCap,
  HelpCircle,
  Mail,
  Phone,
  Shield,
  Star,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthContext';
import { Avatar } from '@/components/Avatar';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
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
  const insets = useSafeAreaInsets();
  const { user, refreshUser, signOut } = useAuth();
  const profileQuery = usePublicProfile(user?.id);

  const [signOutSheetOpen, setSignOutSheetOpen] = useState(false);
  const [infoSheet, setInfoSheet] = useState<'safety' | 'help' | null>(null);

  const postedCount = profileQuery.data?.posted.length ?? 0;
  const runsCount = profileQuery.data?.completed.length ?? 0;

  const handleRefresh = () => {
    void refreshUser();
    void profileQuery.refetch();
  };

  if (!user) return null;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={profileQuery.isRefetching}
            onRefresh={handleRefresh}
            tintColor={RunnaColors.sky}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Curved Cerulean Sky Student Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 10, 22) },
          ]}
        >
          <View style={styles.headerTopRow}>
            <Text style={styles.headerEyebrow}>Profile</Text>
            <View style={styles.tierPill}>
              <Star size={12} color={RunnaColors.ink} fill={RunnaColors.ink} />
              <Text style={styles.tierPillText}>
                {TIER_LABELS[user.trustTier]}
              </Text>
            </View>
          </View>

          <View style={styles.identityRow}>
            <View style={styles.avatarWrap}>
              <Avatar name={user.fullName} uri={user.avatarUrl} size={62} />
              <View style={styles.verifiedBadge}>
                <Check size={11} color="#FFFFFF" strokeWidth={3} />
              </View>
            </View>
            <View style={styles.identityTextCol}>
              <Text style={styles.fullName}>{user.fullName}</Text>
              <Text style={styles.identitySub}>
                {user.matricNumber} · Verified OAU student
              </Text>
            </View>
          </View>

          <View style={styles.watermarkLine}>
            {Array.from({ length: 24 }).map((_, i) => (
              <View key={i} style={styles.watermarkDash} />
            ))}
          </View>
        </View>

        <View style={styles.bodyPad}>
          {/* Inline Hairline Stats */}
          <View style={styles.statsBar}>
            <View style={styles.statCol}>
              <Text style={styles.statValue}>{postedCount}</Text>
              <Text style={styles.statLabel}>Posted</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statValue}>{runsCount}</Text>
              <Text style={styles.statLabel}>Runs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={[styles.statValue, styles.statCampus]}>OAU</Text>
              <Text style={styles.statLabel}>Campus</Text>
            </View>
          </View>

          {/* Student Account Grouped Card */}
          <View style={styles.groupBlock}>
            <Text style={styles.groupLabel}>Student account</Text>
            <View style={styles.groupedCard}>
              <View style={[styles.row, styles.rowBorder]}>
                <View style={styles.rowLeft}>
                  <Mail size={17} color={RunnaColors.sky} />
                  <Text style={styles.rowTitle}>School email</Text>
                </View>
                <Text style={styles.rowValue} numberOfLines={1}>
                  {user.schoolEmail}
                </Text>
              </View>

              <View
                style={[styles.row, Boolean(user.phone) && styles.rowBorder]}
              >
                <View style={styles.rowLeft}>
                  <GraduationCap size={17} color={RunnaColors.sky} />
                  <Text style={styles.rowTitle}>Matric number</Text>
                </View>
                <Text style={styles.rowValue}>{user.matricNumber}</Text>
              </View>

              {user.phone ? (
                <View style={styles.row}>
                  <View style={styles.rowLeft}>
                    <Phone size={17} color={RunnaColors.sky} />
                    <Text style={styles.rowTitle}>Phone</Text>
                  </View>
                  <Text style={styles.rowValue}>{user.phone}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Support & Safety Grouped Card */}
          <View style={styles.groupBlock}>
            <Text style={styles.groupLabel}>Support & safety</Text>
            <View style={styles.groupedCard}>
              <Pressable
                onPress={() => setInfoSheet('safety')}
                android_ripple={{ color: 'rgba(2, 132, 199, 0.08)' }}
                style={[styles.row, styles.rowBorder]}
              >
                <View style={styles.rowLeft}>
                  <Shield size={17} color={RunnaColors.sky} />
                  <Text style={styles.rowTitle}>Campus safety guidelines</Text>
                </View>
                <ChevronRight size={17} color={RunnaColors.muted} />
              </Pressable>

              <Pressable
                onPress={() => setInfoSheet('help')}
                android_ripple={{ color: 'rgba(2, 132, 199, 0.08)' }}
                style={styles.row}
              >
                <View style={styles.rowLeft}>
                  <HelpCircle size={17} color={RunnaColors.sky} />
                  <Text style={styles.rowTitle}>Help & dispute support</Text>
                </View>
                <ChevronRight size={17} color={RunnaColors.muted} />
              </Pressable>
            </View>
          </View>

          {/* Calm Sign Out Row */}
          <Pressable
            onPress={() => setSignOutSheetOpen(true)}
            android_ripple={{ color: 'rgba(186, 26, 26, 0.08)' }}
            style={styles.signOutRow}
          >
            <Text style={styles.signOutText}>Sign out</Text>
            <Text style={styles.signOutHint}>Clears local cache</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Sign Out Confirmation Bottom Sheet */}
      <BottomSheetModal
        visible={signOutSheetOpen}
        onClose={() => setSignOutSheetOpen(false)}
      >
        <Text style={styles.sheetTitle}>Sign out of Runna?</Text>
        <Text style={styles.sheetBody}>
          Your saved session and offline campus cache on this phone will be
          cleared.
        </Text>
        <View style={styles.sheetBtns}>
          <Button
            title="Stay signed in"
            variant="outline"
            onPress={() => setSignOutSheetOpen(false)}
            style={styles.sheetHalf}
          />
          <Button
            title="Sign out"
            variant="danger"
            onPress={() => {
              setSignOutSheetOpen(false);
              void signOut();
            }}
            style={styles.sheetHalf}
          />
        </View>
      </BottomSheetModal>

      {/* Safety / Help Info Sheet */}
      <BottomSheetModal
        visible={infoSheet !== null}
        onClose={() => setInfoSheet(null)}
      >
        <Text style={styles.sheetTitle}>
          {infoSheet === 'safety'
            ? 'Campus safety guidelines'
            : 'Help & dispute support'}
        </Text>
        <Text style={styles.sheetBody}>
          {infoSheet === 'safety'
            ? 'Meet at public campus spots (porter’s lodges, faculty lobbies, or SUB), verify required photo proof before confirming completion, and never share your OTP.'
            : 'If an errand doesn’t go as agreed, open the errand details and tap the menu (⋮) to report a dispute for support review.'}
        </Text>
        <Button title="Got it" onPress={() => setInfoSheet(null)} />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  scrollContent: {
    paddingBottom: 112,
  },
  header: {
    backgroundColor: RunnaColors.sky,
    paddingHorizontal: RunnaSpacing.xl,
    paddingBottom: 22,
    borderBottomLeftRadius: RunnaRadii.xl,
    borderBottomRightRadius: RunnaRadii.xl,
    gap: 14,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerEyebrow: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  tierPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: RunnaColors.yellow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RunnaRadii.full,
  },
  tierPillText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 11.5,
    color: RunnaColors.ink,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrap: {
    position: 'relative',
  },
  verifiedBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 21,
    height: 21,
    borderRadius: 10.5,
    backgroundColor: RunnaColors.success,
    borderWidth: 2,
    borderColor: RunnaColors.sky,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityTextCol: {
    flex: 1,
    gap: 3,
  },
  fullName: {
    fontFamily: RunnaFonts.heading,
    fontSize: 21,
    color: '#FFFFFF',
  },
  identitySub: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  watermarkLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  watermarkDash: {
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(253, 230, 138, 0.55)',
  },
  bodyPad: {
    paddingHorizontal: RunnaSpacing.xl,
    paddingTop: 18,
    gap: 18,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  statCol: {
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontFamily: RunnaFonts.heading,
    fontSize: 21,
    color: RunnaColors.ink,
    fontVariant: ['tabular-nums'],
  },
  statCampus: {
    color: RunnaColors.sky,
  },
  statLabel: {
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: RunnaColors.outline,
  },
  groupBlock: {
    gap: 8,
  },
  groupLabel: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  groupedCard: {
    backgroundColor: RunnaColors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: RunnaColors.outline,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowTitle: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14,
    color: RunnaColors.ink,
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: RunnaFonts.body,
    fontSize: 13.5,
    color: RunnaColors.muted,
  },
  signOutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: RunnaColors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: RunnaColors.outline,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  signOutText: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14.5,
    color: RunnaColors.danger,
  },
  signOutHint: {
    fontFamily: RunnaFonts.body,
    fontSize: 13,
    color: RunnaColors.muted,
  },
  sheetTitle: {
    fontFamily: RunnaFonts.heading,
    fontSize: 20,
    color: RunnaColors.ink,
  },
  sheetBody: {
    fontFamily: RunnaFonts.body,
    fontSize: 14.5,
    color: RunnaColors.slate,
    lineHeight: 21,
  },
  sheetBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  sheetHalf: {
    flex: 1,
  },
});
