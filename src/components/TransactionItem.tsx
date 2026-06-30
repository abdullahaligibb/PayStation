import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Transaction } from '../types';
import { colors } from '../theme';
import { chf } from '../utils/format';

export default function TransactionItem({ item, onPress }: { item: Transaction; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={styles.dot} />
      <View style={styles.texts}>
        <Text style={styles.title}>{item.description}</Text>
        <Text style={styles.meta}>{item.category}</Text>
      </View>
      <Text style={[styles.amount, item.type === 'income' ? styles.positive : styles.negative]}>
        {item.type === 'income' ? '+' : '-'} {chf(item.amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: '#EDF2F6' },
  dot: { width: 10, height: 10, borderRadius: 999, backgroundColor: colors.teal },
  texts: { flex: 1 },
  title: { color: colors.text, fontWeight: '800' },
  meta: { color: colors.muted, marginTop: 3 },
  amount: { fontWeight: '900' },
  positive: { color: colors.green },
  negative: { color: colors.orange }
});
