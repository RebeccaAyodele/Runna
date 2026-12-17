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
  { label: string; tone: StatusTone; hint: string }
> = {
  open: {
    label: 'Open',
    tone: 'open',
    hint: 'Waiting for a runner',
  },
  claimed: {
    label: 'Claimed',
    tone: 'active',
    hint: 'A runner is on it',
  },
  in_progress: {
    label: 'In progress',
    tone: 'active',
    hint: 'Runner is on the way',
  },
  completed: {
    label: 'Completed',
    tone: 'active',
    hint: 'Proof submitted — awaiting confirmation',
  },
  confirmed: {
    label: 'Confirmed',
    tone: 'done',
    hint: 'Done and confirmed',
  },
  cancelled: {
    label: 'Cancelled',
    tone: 'blocked',
    hint: 'Cancelled by the poster',
  },
  expired: {
    label: 'Expired',
    tone: 'blocked',
    hint: 'The claim window ran out',
  },
  missed_deadline: {
    label: 'Missed deadline',
    tone: 'blocked',
    hint: 'Not finished in time',
  },
  disputed: {
    label: 'Disputed',
    tone: 'blocked',
    hint: 'Flagged for support review',
  },
};

export const TONE_COLORS: Record<
  StatusTone,
  { text: string; bg: string; dot: string }
> = {
  open: {
    text: RunnaColors.blue,
    bg: RunnaColors.blueSoft,
    dot: RunnaColors.blue,
  },
  active: {
    text: RunnaColors.coral,
    bg: RunnaColors.coralSoft,
    dot: RunnaColors.coral,
  },
  done: {
    text: RunnaColors.success,
    bg: RunnaColors.successSoft,
    dot: RunnaColors.success,
  },
  blocked: {
    text: RunnaColors.danger,
    bg: RunnaColors.dangerSoft,
    dot: RunnaColors.danger,
  },
};
