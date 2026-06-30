import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, shadow } from '../theme';

export default function AppCard({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E1E9F0',
    ...shadow
  }
});
