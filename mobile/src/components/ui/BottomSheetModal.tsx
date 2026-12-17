import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RunnaColors, RunnaRadii, RunnaSpacing } from '@/constants/theme';

interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheetModal({
  visible,
  onClose,
  children,
}: BottomSheetModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 12, 26) },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.grabber} />
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 25, 35, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: RunnaColors.surface,
    borderTopLeftRadius: RunnaRadii.xl,
    borderTopRightRadius: RunnaRadii.xl,
    paddingTop: 12,
    paddingHorizontal: RunnaSpacing.xl,
    gap: 14,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 99,
    backgroundColor: '#D1DAE6',
    alignSelf: 'center',
    marginBottom: 4,
  },
});
