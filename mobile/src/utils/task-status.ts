import { RunnaColors } from '@/constants/theme';
import type { TaskStatus } from '@/types/api';

export type StatusTone = 'open' | 'active' | 'done' | 'blocked';

export const TASK_STAGES: readonly TaskStatus[] = [
  'open',
  'claimed',
  'in_progress',
  'completed',
  'confirmed',
];

export const STATUS_META: Record<
  TaskStatus,
  { label: string; shortLabel: string; tone: StatusTone; hint: string }
> = {
  open: {
    label: 'Open',
    shortLabel: 'Open',
    tone: 'open',
    hint: 'Waiting for a runner',
  },
  claimed: {
    label: 'Claimed',
    shortLabel: 'Claimed',
    tone: 'active',
    hint: 'A runner is on it',
  },
  in_progress: {
    label: 'In progress',
    shortLabel: 'Active',
    tone: 'active',
    hint: 'Runner is on the way',
  },
  completed: {
    label: 'Completed',
    shortLabel: 'Proof',
    tone: 'active',
    hint: 'Proof submitted — awaiting confirmation',
  },
  confirmed: {
    label: 'Confirmed',
    shortLabel: 'Done',
    tone: 'done',
    hint: 'Done and confirmed',
  },
  cancelled: {
    label: 'Cancelled',
    shortLabel: 'Cancelled',
    tone: 'blocked',
    hint: 'Cancelled by the poster',
  },
  expired: {
    label: 'Expired',
    shortLabel: 'Expired',
    tone: 'blocked',
    hint: 'The claim window ran out',
  },
  missed_deadline: {
    label: 'Missed deadline',
    shortLabel: 'Missed',
    tone: 'blocked',
    hint: 'Not finished in time',
  },
  disputed: {
    label: 'Disputed',
    shortLabel: 'Disputed',
    tone: 'blocked',
    hint: 'Flagged for support review',
  },
};

export const TONE_COLORS: Record<
  StatusTone,
  { text: string; bg: string; dot: string }
> = {
  open: {
    text: RunnaColors.sky,
    bg: RunnaColors.skyPill,
    dot: RunnaColors.sky,
  },
  active: {
    text: RunnaColors.coralText,
    bg: RunnaColors.coralSoft,
    dot: RunnaColors.coral,
  },
  done: {
    text: RunnaColors.successText,
    bg: RunnaColors.successSoft,
    dot: RunnaColors.success,
  },
  blocked: {
    text: RunnaColors.danger,
    bg: RunnaColors.dangerSoft,
    dot: RunnaColors.danger,
  },
};
