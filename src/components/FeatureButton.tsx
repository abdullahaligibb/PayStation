import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii } from '../theme';

export default function FeatureButton({
  title,
  subtitle,
  badge,
  onPress,
  disabled = false
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity activeOpacity={0.9} disabled={disabled} style={[styles.button, disabled && styles.buttonDisabled]} onPress={onPress}>
      <View style={styles.topRow}>
        <Text style={[styles.text, disabled && styles.textDisabled]}>{title}</Text>
        {badge ? <Text style={[styles.badge, disabled && styles.badgeDisabled]}>{badge}</Text> : null}
      </View>
      {subtitle ? <Text style={[styles.subtitle, disabled && styles.subtitleDisabled]}>{subtitle}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    padding: 16,
    borderRadius: radii.lg,
    flexGrow: 1,
    flexBasis: 160,
    minHeight: 104,
    justifyContent: 'space-between',
    gap: 14
  },
  buttonDisabled: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12
  },
  text: { color: colors.navy, fontWeight: '800', flex: 1 },
  textDisabled: { color: colors.textSoft },
  subtitle: { color: colors.textSoft, fontWeight: '600', lineHeight: 19 },
  subtitleDisabled: { color: colors.muted },
  badge: {
    backgroundColor: colors.aqua,
    color: colors.teal,
    fontSize: 11,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    overflow: 'hidden'
  },
  badgeDisabled: {
    backgroundColor: colors.background,
    color: colors.textSoft
  }
});
