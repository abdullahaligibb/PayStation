export const colors = {
  navy: '#1F3F68',
  navyDeep: '#183253',
  blue: '#2F6F91',
  teal: '#5AB0C4',
  aqua: '#DFF5F8',
  gold: '#F2C76C',
  background: '#F3F6F9',
  backgroundElevated: '#F8FBFC',
  card: '#FFFFFF',
  cardMuted: '#F4F8FB',
  text: '#162534',
  textSoft: '#587086',
  muted: '#6B7C8D',
  border: '#D3DFE8',
  borderStrong: '#B7CAD7',
  green: '#2FA86D',
  greenSoft: '#E3F5EC',
  orange: '#E67635',
  orangeSoft: '#FCEBDD',
  red: '#D84A3A',
  redSoft: '#FCE5E2',
  white: '#FFFFFF'
};

export const gradients = {
  brand: [colors.navyDeep, colors.navy] as const,
  hero: [colors.blue, colors.teal] as const,
  surface: [colors.backgroundElevated, colors.card] as const
};

export const radii = {
  sm: 10,
  md: 18,
  lg: 24,
  pill: 999
};

export const shadow = {
  shadowColor: '#10263B',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.12,
  shadowRadius: 22,
  elevation: 6
};
