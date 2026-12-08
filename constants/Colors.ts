// RangeGo design tokens: Apple-style dark UI with a vibrant emerald
// gradient and champagne gold for premium touches.
export const Colors = {
  background: '#000000',
  surface: '#111113',
  surfaceRaised: '#1C1C1F',
  elevated: '#26262B',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  text: '#F5F5F7',
  textSecondary: 'rgba(235,235,245,0.62)',
  textTertiary: 'rgba(235,235,245,0.32)',
  accent: '#1FE58F',
  accentDeep: '#00B884',
  accentDim: 'rgba(31,229,143,0.14)',
  accentText: '#00140B',
  gold: '#E9C46A',
  goldDim: 'rgba(233,196,106,0.14)',
  warning: '#FFB547',
  danger: '#FF453A',
  dangerDim: 'rgba(255,69,58,0.14)',
  glass: 'rgba(17,17,19,0.78)',
};

export const Gradients = {
  accent: ['#3BF5A6', '#00B884'] as const,
  gold: ['#F7E6A8', '#D2A148'] as const,
  heroFade: ['rgba(0,0,0,0)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.92)'] as const,
  aurora: ['rgba(31,229,143,0.22)', 'rgba(0,0,0,0)'] as const,
};

export const Radius = { sm: 10, md: 14, lg: 22, xl: 28, pill: 999 };
export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const Type = {
  largeTitle: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.6 },
  title2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  headline: { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.2 },
  body: { fontSize: 16, fontWeight: '400' as const },
  callout: { fontSize: 15, fontWeight: '400' as const },
  footnote: { fontSize: 13, fontWeight: '500' as const },
  caption: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.4 },
};
