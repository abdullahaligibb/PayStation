import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';
import { chf } from '../utils/format';

export type OpenAmountDirection = 'receivable' | 'payable';

export interface OpenAmount {
  id: string;
  personName: string;
  description: string;
  amount: number;
  direction: OpenAmountDirection;
}

export default function OpenAmountItem({ item, onPress }: { item: OpenAmount; onPress?: () => void }) {
  const isReceivable = item.direction === 'receivable';
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={[styles.dot, isReceivable ? styles.dotReceivable : styles.dotPayable]} />
      <View style={styles.texts}>
        <Text style={styles.title}>{item.personName}</Text>
        <Text style={styles.meta}>{item.description}</Text>
      </View>
      <Text style={[styles.amount, isReceivable ? styles.positive : styles.negative]}>
        {isReceivable ? '+' : '-'} {chf(item.amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: '#EDF2F6' },
  dot: { width: 10, height: 10, borderRadius: 999 },
  dotReceivable: { backgroundColor: colors.green },
  dotPayable: { backgroundColor: colors.orange },
  texts: { flex: 1 },
  title: { color: colors.text, fontWeight: '800' },
  meta: { color: colors.muted, marginTop: 3 },
  amount: { fontWeight: '900' },
  positive: { color: colors.green },
  negative: { color: colors.orange }
});
