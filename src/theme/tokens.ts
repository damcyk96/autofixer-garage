/**
 * Design tokens for the "Garage at night" direction.
 * Autofixer's navy and orange are the starting point; orange is an accent only.
 */
export const colors = {
  background: '#11151C',
  sheet: '#1A2029',
  surface: '#232A35',
  text: '#F2F3F5',
  textSecondary: 'rgba(242, 243, 245, 0.62)',
  textMuted: 'rgba(242, 243, 245, 0.42)',
  hairline: 'rgba(255, 255, 255, 0.08)',
  track: 'rgba(255, 255, 255, 0.08)',
  trackFill: 'rgba(255, 255, 255, 0.32)',
  accent: '#EA580C',
  accentSoft: 'rgba(234, 88, 12, 0.14)',
  plateBlue: '#1D4ED8',
  carBody: '#C9CED6',
  onLight: '#11151C',
} as const;

export const fonts = {
  light: 'Montserrat_300Light',
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  screen: 24,
} as const;

export const radius = {
  sm: 6,
  md: 14,
  lg: 20,
  sheet: 28,
} as const;

export const type = {
  caption: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' as const, color: colors.textMuted },
  small: { fontFamily: fonts.regular, fontSize: 12, color: colors.textSecondary },
  body: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  title: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  heading: { fontFamily: fonts.medium, fontSize: 24, color: colors.text, letterSpacing: -0.3 },
  display: { fontFamily: fonts.light, fontSize: 36, color: colors.text, letterSpacing: -0.8, fontVariant: ['tabular-nums' as const] },
} as const;
