import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../theme';
import { chf } from '../utils/format';

export default function CategoryProgressBar({
  label,
  amount,
  total,
  helper,
  accentColor = colors.orange
}: {
  label: string;
  amount: number;
  total: number;
  helper?: string;
  accentColor?: string;
}) {
  const progress = total > 0 ? Math.min(1, amount / total) : 0;

  return (
    <View style={styles.stack}>
      <View style={styles.row}>
        <View style={styles.labelStack}>
          <Text style={styles.label}>{label}</Text>
          {helper ? <Text style={styles.helper}>{helper}</Text> : null}
        </View>
        <Text style={styles.amount}>{chf(amount)}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: accentColor }]} />
      </View>
      <Text style={styles.meta}>{Math.round(progress * 100)}% der Monatsausgaben</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 8
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12
  },
  labelStack: {
    flex: 1,
    gap: 2
  },
  label: {
    color: colors.text,
    fontWeight: '800'
  },
  helper: {
    color: colors.textSoft,
    fontSize: 12,
    fontWeight: '600'
  },
  amount: {
    color: colors.navy,
    fontWeight: '900'
  },
  track: {
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.cardMuted,
    overflow: 'hidden'
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    minWidth: 0
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700'
  }
});
