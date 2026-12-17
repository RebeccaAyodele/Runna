import { Platform } from 'react-native';

/**
 * Runna brand & semantic design tokens (aligned with .docs/DESIGN.md & frontend/app/globals.css).
 */
export const RunnaColors = {
  paper: '#f7f8fb',
  surface: '#ffffff',
  surfaceMuted: '#f1f3f9',
  blue: '#1550ff',
  blueSoft: '#e7edff',
  blueMist: '#f2f3ff',
  coral: '#ff6b4a',
  coralSoft: '#fff0ec',
  ink: '#191d2b',
  slate: '#434656',
  muted: '#6b7280',
  outline: '#e2e8f0',
  outlineStrong: '#c4c5d9',
  success: '#12b76a',
  successSoft: '#ecfdf3',
  danger: '#ba1a1a',
  dangerSoft: '#fef2f2',
  star: '#ffc107',
} as const;

export const RunnaFonts = {
  heading: 'BricolageGrotesque_700Bold',
  headingExtraBold: 'BricolageGrotesque_800ExtraBold',
  body: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemiBold: 'InstrumentSans_600SemiBold',
  bodyBold: 'InstrumentSans_700Bold',
} as const;

export const RunnaRadii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const RunnaSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const RunnaShadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#1550ff',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 18,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
  buttonCoral: Platform.select({
    ios: {
      shadowColor: '#ff6b4a',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
    },
    android: {
      elevation: 4,
    },
    default: {},
  }),
} as const;

export const Colors = {
  light: {
    text: RunnaColors.ink,
    background: RunnaColors.paper,
    backgroundElement: RunnaColors.surface,
    backgroundSelected: RunnaColors.blueSoft,
    textSecondary: RunnaColors.muted,
  },
  dark: {
    text: '#ffffff',
    background: '#11131b',
    backgroundElement: '#191d2b',
    backgroundSelected: '#252b3d',
    textSecondary: '#9ca3af',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: RunnaFonts.body,
    serif: 'ui-serif',
    rounded: RunnaFonts.heading,
    mono: 'ui-monospace',
  },
  default: {
    sans: RunnaFonts.body,
    serif: 'serif',
    rounded: RunnaFonts.heading,
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
