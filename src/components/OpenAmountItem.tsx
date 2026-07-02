import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OpenAmount } from '../types';
import { colors } from '../theme';
import { chf } from '../utils/format';

export default function OpenAmountItem({ item, friendName, onMarkPaid }: { item: OpenAmount; friendName: string; onMarkPaid?: () => void }) {
  const isReceivable = item.direction === 'receivable';
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.dot, isReceivable ? styles.dotReceivable : styles.dotPayable]} />
        <View style={styles.texts}>
          <Text style={styles.title}>{friendName}</Text>
          <Text style={styles.meta}>{item.reason}</Text>
        </View>
        <Text style={[styles.amount, isReceivable ? styles.positive : styles.negative]}>
          {isReceivable ? '+' : '-'} {chf(item.amount)}
        </Text>
      </View>
      {onMarkPaid ? (
        <TouchableOpacity style={[styles.paidButton, isReceivable ? styles.paidButtonReceivable : styles.paidButtonPayable]} onPress={onMarkPaid}>
          <Text style={[styles.paidButtonText, isReceivable ? styles.positive : styles.negative]}>✓ Bezahlt</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EDF2F6' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 999 },
  dotReceivable: { backgroundColor: colors.green },
  dotPayable: { backgroundColor: colors.orange },
  texts: { flex: 1 },
  title: { color: colors.text, fontWeight: '800' },
  meta: { color: colors.muted, marginTop: 3 },
  amount: { fontWeight: '900' },
  positive: { color: colors.green },
  negative: { color: colors.orange },
  paidButton: { marginTop: 10, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  paidButtonReceivable: { backgroundColor: '#E4F5EC' },
  paidButtonPayable: { backgroundColor: '#FBEADF' },
  paidButtonText: { fontWeight: '800' }
});
