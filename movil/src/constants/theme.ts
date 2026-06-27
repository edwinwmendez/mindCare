import '@/global.css';

import { Platform } from 'react-native';

export const brandColors = {
  brandDark: '#15323B',
  primary: '#0F6E78',
  accent: '#2FB6A8',
  navy: '#1F4E79',
  surface: '#F5FAFB',
  card: '#FFFFFF',
  textPrimary: '#15323B',
  textSecondary: '#5B7178',
  border: '#D2DCE1',
  error: '#C0392B',
  success: '#2E9E5B',
  warning: '#E8821E',
  riskMinimo: '#3FA34D',
  riskLeve: '#F2C200',
  riskModerado: '#E8821E',
  riskSevero: '#E0453A',
  catEstres: '#9FE0CF',
  catAnsiedad: '#C9B8F0',
  catTristeza: '#A9C8F0',
  catRelaciones: '#F6C9A0',
  catAutoestima: '#F4B8C4',
  catGeneral: '#BBE3E0',
} as const;

export const Colors = {
  light: {
    text: brandColors.textPrimary,
    textPrimary: brandColors.textPrimary,
    textSecondary: brandColors.textSecondary,
    background: brandColors.surface,
    backgroundElement: '#EAF4F6',
    backgroundSelected: '#D7EEF0',
    surface: brandColors.card,
    card: brandColors.card,
    border: brandColors.border,
    primary: brandColors.primary,
    accent: brandColors.accent,
    success: brandColors.success,
    error: brandColors.error,
    warning: brandColors.warning,
  },
  dark: {
    text: '#F5FAFB',
    textPrimary: '#F5FAFB',
    textSecondary: '#B5C5CA',
    background: '#081B20',
    backgroundElement: '#102B33',
    backgroundSelected: '#173C45',
    surface: '#102B33',
    card: '#12323A',
    border: '#2D515A',
    primary: brandColors.accent,
    accent: '#7DE0D5',
    success: '#65C989',
    error: '#FF8A80',
    warning: '#F4B45F',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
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
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  seven: 32,
  eight: 40,
  twelve: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const Typography = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  subtitle: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
} as const;

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: brandColors.brandDark,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: {
      elevation: 3,
    },
    default: {
      boxShadow: '0 8px 24px rgba(21, 50, 59, 0.08)',
    },
  }),
} as const;

export const BottomTabInset = Platform.select({ ios: 54, android: 80, web: 88 }) ?? 0;
export const MaxContentWidth = 800;
