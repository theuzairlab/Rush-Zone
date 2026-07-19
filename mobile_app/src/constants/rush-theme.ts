/**
 * Rush Zone design tokens — ported from src/style.css
 */
export const RushTheme = {
  light: {
    spark: '#FF6B2C',
    sparkHover: '#E85D22',
    sparkSoft: 'rgba(255, 107, 44, 0.08)',
    bg: '#F8F8F6',
    bgCard: '#FFFFFF',
    bgInset: '#F0EFEB',
    bgOverlay: 'rgba(0, 0, 0, 0.45)',
    text: '#1C1C1E',
    text2: '#55555E',
    text3: '#8E8E96',
    border: 'rgba(0, 0, 0, 0.06)',
    green: '#2ECC71',
    greenBg: 'rgba(46,204,113,0.10)',
    red: '#E74C3C',
    blue: '#3498DB',
    blueBg: 'rgba(52,152,219,0.10)',
    purple: '#9B59B6',
    purpleBg: 'rgba(155,89,182,0.10)',
    yellow: '#F39C12',
  },
  dark: {
    spark: '#FF6B2C',
    sparkHover: '#E85D22',
    sparkSoft: 'rgba(255, 107, 44, 0.12)',
    bg: '#111113',
    bgCard: '#1A1A1E',
    bgInset: '#161618',
    bgOverlay: 'rgba(0, 0, 0, 0.65)',
    text: '#F3F4F6',
    text2: '#9CA3AF',
    text3: '#6B7280',
    border: 'rgba(255, 255, 255, 0.07)',
    green: '#2ECC71',
    greenBg: 'rgba(46,204,113,0.12)',
    red: '#E74C3C',
    blue: '#3498DB',
    blueBg: 'rgba(52,152,219,0.12)',
    purple: '#9B59B6',
    purpleBg: 'rgba(155,89,182,0.12)',
    yellow: '#F39C12',
  },
} as const;

export type RushColorScheme = keyof typeof RushTheme;
export type RushColors = (typeof RushTheme)[RushColorScheme];

export const Spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const FontSize = {
  xs: 11,
  sm: 12,
  base: 13,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  display: 28,
} as const;

/** Parse rank.bg CSS gradient to [start, end] for LinearGradient */
export function getGradientColors(cssGradient: string): [string, string] {
  const matches = cssGradient.match(/#[0-9A-Fa-f]{3,8}/g);
  if (matches && matches.length >= 2) return [matches[0], matches[1]];
  return ['#FF6B2C', '#FF8F47'];
}

export const TAB_ROUTES = [
  { name: 'home', title: 'Home' },
  { name: 'compete', title: 'Compete' },
  { name: 'clans', title: 'Clans' },
  { name: 'community', title: 'Community' },
  { name: 'wallet', title: 'Wallet' },
  { name: 'profile', title: 'Profile' },
] as const;
