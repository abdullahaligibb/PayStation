import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radii, shadow } from '../theme';

export default function AppCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.card, style]}>
      <View pointerEvents="none" style={styles.glow} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow
  },
  glow: {
    position: 'absolute',
    top: -52,
    right: -28,
    width: 140,
    height: 140,
    borderRadius: radii.pill,
    backgroundColor: colors.aqua,
    opacity: 0.9
  },
  content: {
    gap: 12
  }
});
