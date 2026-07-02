import { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, radii, shadow } from '../theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' | 'tonal';

export default function PrimaryButton({ children, onPress, variant = 'primary' }: { children: ReactNode; onPress: () => void; variant?: ButtonVariant }) {
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      style={[
        styles.button,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'danger' && styles.danger,
        variant === 'ghost' && styles.ghost,
        variant === 'success' && styles.success,
        variant === 'tonal' && styles.tonal
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.text,
          variant === 'secondary' && styles.secondaryText,
          variant === 'ghost' && styles.ghostText,
          variant === 'tonal' && styles.tonalText
        ]}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: radii.lg,
    alignItems: 'center',
    borderWidth: 1
  },
  primary: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
    ...shadow
  },
  secondary: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.borderStrong
  },
  danger: { backgroundColor: colors.red, borderColor: colors.red },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: colors.borderStrong
  },
  success: {
    backgroundColor: colors.green,
    borderColor: colors.green,
    ...shadow
  },
  tonal: {
    backgroundColor: colors.aqua,
    borderColor: colors.teal
  },
  text: { color: 'white', fontWeight: '800', fontSize: 15 },
  secondaryText: { color: colors.navy },
  ghostText: { color: colors.text },
  tonalText: { color: colors.navy }
});
