import { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme';

export default function PrimaryButton({ children, onPress, variant = 'primary' }: { children: ReactNode; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' }) {
  return (
    <TouchableOpacity style={[styles.button, variant === 'secondary' && styles.secondary, variant === 'danger' && styles.danger]} onPress={onPress}>
      <Text style={[styles.text, variant === 'secondary' && styles.secondaryText]}>{children}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.navy, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  secondary: { backgroundColor: '#EAF3F7' },
  danger: { backgroundColor: colors.red },
  text: { color: 'white', fontWeight: '800' },
  secondaryText: { color: colors.navy }
});
