import { Platform } from 'react-native';

/**
 * Runna "Penny's Room" Design System Tokens
 * - Cerulean Sky (#0284C7) + Aqua (#38BDF8) primary brand & route structure
 * - Tangerine Coral (#FF6B4A) warm action/urgency accent
 * - Marigold Yellow (#FFC107) 5% spark for route origin, stars, and trust badges
 * - Warm Cool Paper (#F7F9FC) & Pure White (#FFFFFF) airy surfaces
 */
export const RunnaColors = {
  paper: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF3F8',

  // Primary Cerulean Sky & Aqua
  sky: '#0284C7',
  skyDark: '#0369A1',
  aqua: '#38BDF8',
  skySoft: '#F0F9FF',
  skyPill: '#E0F2FE',

  // Aliases preserved for existing imports
  blue: '#0284C7',
  blueSoft: '#E0F2FE',
  blueMist: '#F0F9FF',

  // Tangerine Coral (15% warm accent)
  coral: '#FF6B4A',
  coralSoft: '#FFF0EC',
  coralText: '#C4462A',

  // Marigold Yellow (5% spark accent)
  yellow: '#FFC107',
  yellowSoft: '#FEF3C7',
  yellowText: '#92400E',
  yellowGlow: '#FDE68A',
  star: '#FFC107',

  // Typography & Borders
  ink: '#191D2B',
  slate: '#434656',
  muted: '#6B7280',
  outline: '#E5EBF3',
  outlineStrong: '#CBD5E1',

  // Status
  success: '#12B76A',
  successText: '#0E7A4A',
  successSoft: '#ECFDF3',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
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
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 9999,
} as const;

export const RunnaSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RunnaShadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#0284C7',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
  floatingNav: Platform.select({
    ios: {
      shadowColor: '#0284C7',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
    },
    android: {
      elevation: 8,
    },
    default: {},
  }),
  buttonPrimary: Platform.select({
    ios: {
      shadowColor: '#0284C7',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.24,
      shadowRadius: 18,
    },
    android: {
      elevation: 4,
    },
    default: {},
  }),
  buttonCoral: Platform.select({
    ios: {
      shadowColor: '#FF6B4A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.26,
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
    backgroundSelected: RunnaColors.skyPill,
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
