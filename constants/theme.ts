import { Platform } from 'react-native';

// ── PillSync Brand Palette ────────────────────────────────────────────────────
export const Palette = {
  green100: '#DCFCE7',
  green200: '#BBF7D0',
  green400: '#4ADE80',
  green500: '#22C55E',
  green600: '#16A34A',
  green700: '#15803D',

  gray50:  '#F8FAFC',
  gray100: '#F1F5F9',
  gray200: '#E2E8F0',
  gray300: '#CBD5E1',
  gray400: '#94A3B8',
  gray500: '#64748B',
  gray600: '#475569',
  gray700: '#334155',
  gray800: '#1E293B',
  gray900: '#0F172A',

  white: '#FFFFFF',
  black: '#000000',
};

// ── Semantic Color Tokens ─────────────────────────────────────────────────────
// Same shape as before — Colors.light / Colors.dark — so useThemeColor works
// unchanged across the entire codebase.
export const Colors = {
  light: {
    // Surfaces
    background:      Palette.white,
    backgroundAlt:   Palette.gray50,
    surface:         Palette.white,
    surfaceAlt:      Palette.gray100,

    // Text
    text:            Palette.gray900,
    textSecondary:   Palette.gray500,
    textMuted:       Palette.gray400,

    // Brand / Accent
    tint:            Palette.green500,
    accent:          Palette.green500,
    accentLight:     Palette.green100,
    accentMid:       Palette.green200,

    // Borders
    border:          Palette.gray200,
    borderLight:     Palette.gray100,

    // Tab bar
    icon:            Palette.gray500,
    tabIconDefault:  Palette.gray400,
    tabIconSelected: Palette.green500,
  },

  dark: {
    // Surfaces
    background:      '#0D1B12',
    backgroundAlt:   '#132019',
    surface:         '#1A2E1F',
    surfaceAlt:      '#223328',

    // Text
    text:            '#F0F4F1',
    textSecondary:   '#7A9185',
    textMuted:       '#4A6358',

    // Brand / Accent
    tint:            Palette.green400,
    accent:          Palette.green400,
    accentLight:     '#1E3A2A',
    accentMid:       '#1A3323',

    // Borders
    border:          '#1E2E25',
    borderLight:     '#182419',

    // Tab bar
    icon:            '#7A9185',
    tabIconDefault:  '#4A6358',
    tabIconSelected: Palette.green400,
  },
};

// ── Font Stack ────────────────────────────────────────────────────────────────
export const Fonts = Platform.select({
  ios: {
    sans:    'system-ui',
    serif:   'ui-serif',
    rounded: 'ui-rounded',
    mono:    'ui-monospace',
  },
  default: {
    sans:    'normal',
    serif:   'serif',
    rounded: 'normal',
    mono:    'monospace',
  },
  web: {
    sans:    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif:   "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono:    "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// ── Spacing & Radius ──────────────────────────────────────────────────────────
export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  full: 999,
};