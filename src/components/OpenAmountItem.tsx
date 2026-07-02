import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OpenAmount } from '../types';
import { colors, radii } from '../theme';
import { chf } from '../utils/format';

export default function OpenAmountItem({ item, friendName, onMarkPaid }: { item: OpenAmount; friendName: string; onMarkPaid?: () => void }) {
  const isReceivable = item.direction === 'receivable';

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.avatar, isReceivable ? styles.avatarReceivable : styles.avatarPayable]}>
          <Text style={styles.avatarText}>{friendName.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.texts}>
          <Text style={styles.title}>{friendName}</Text>
          <Text style={styles.meta}>{item.reason}</Text>
        </View>
        <View style={styles.amountWrap}>
          <Text style={[styles.amount, isReceivable ? styles.positive : styles.negative]}>
            {isReceivable ? '+' : '-'} {chf(item.amount)}
          </Text>
          <Text style={styles.amountHint}>{isReceivable ? 'Du bekommst' : 'Du schuldest'}</Text>
        </View>
      </View>
      {onMarkPaid ? (
        <TouchableOpacity style={[styles.paidButton, isReceivable ? styles.paidButtonReceivable : styles.paidButtonPayable]} onPress={onMarkPaid}>
          <Text style={[styles.paidButtonText, isReceivable ? styles.positive : styles.negative]}>Bezahlt</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarReceivable: {
    backgroundColor: colors.greenSoft
  },
  avatarPayable: {
    backgroundColor: colors.orangeSoft
  },
  avatarText: {
    color: colors.navy,
    fontWeight: '900'
  },
  texts: {
    flex: 1
  },
  title: {
    color: colors.text,
    fontWeight: '800'
  },
  meta: {
    color: colors.muted,
    marginTop: 3,
    fontSize: 12
  },
  amountWrap: {
    alignItems: 'flex-end',
    gap: 3
  },
  amount: {
    fontWeight: '900'
  },
  amountHint: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700'
  },
  positive: {
    color: colors.green
  },
  negative: {
    color: colors.orange
  },
  paidButton: {
    paddingVertical: 10,
    borderRadius: radii.pill,
    alignItems: 'center'
  },
  paidButtonReceivable: {
    backgroundColor: '#EAF7EF'
  },
  paidButtonPayable: {
    backgroundColor: '#FEF0E6'
  },
  paidButtonText: {
    fontWeight: '800'
  }
});
