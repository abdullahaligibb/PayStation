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
    borderRadius: radii.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow
  },
  glow: {
    position: 'absolute',
    top: -54,
    right: -24,
    width: 150,
    height: 150,
    borderRadius: radii.pill,
    backgroundColor: colors.aqua,
    opacity: 0.75
  },
  content: {
    gap: 12
  }
});
