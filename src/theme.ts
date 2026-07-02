export const colors = {
  navy: '#24456F',
  navyDeep: '#1C3456',
  blue: '#35698D',
  teal: '#62B1C6',
  aqua: '#E6F5F8',
  gold: '#F2C76C',
  background: '#EEF3F8',
  backgroundElevated: '#F7FAFC',
  card: '#FFFFFF',
  cardMuted: '#F5F8FC',
  text: '#1C2D42',
  textSoft: '#6A8094',
  muted: '#8697AA',
  border: '#D7E2EC',
  borderStrong: '#C1D1DE',
  green: '#53BB61',
  greenSoft: '#ECF8EF',
  orange: '#F08942',
  orangeSoft: '#FEF1E7',
  red: '#E24C42',
  redSoft: '#FDE7E4',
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
  shadowOpacity: 0.1,
  shadowRadius: 20,
  elevation: 5
};
