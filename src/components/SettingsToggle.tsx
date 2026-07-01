import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii } from '../theme';

export default function SettingsToggle({
  title,
  description,
  value,
  onToggle
}: {
  title: string;
  description: string;
  value: boolean;
  onToggle: (nextValue: boolean) => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.row} onPress={() => onToggle(!value)}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <View style={[styles.toggle, value && styles.toggleActive]}>
        <View style={[styles.knob, value && styles.knobActive]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    paddingVertical: 4
  },
  copy: {
    flex: 1,
    gap: 3
  },
  title: {
    color: colors.text,
    fontWeight: '800'
  },
  description: {
    color: colors.textSoft,
    lineHeight: 19
  },
  toggle: {
    width: 54,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.borderStrong,
    padding: 4,
    justifyContent: 'center'
  },
  toggleActive: {
    backgroundColor: colors.teal
  },
  knob: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.white
  },
  knobActive: {
    alignSelf: 'flex-end'
  }
});
