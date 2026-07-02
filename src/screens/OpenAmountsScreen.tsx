import { Alert, StyleSheet, Text, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import OpenAmountItem from '../components/OpenAmountItem';
import { colors, radii } from '../theme';
import { Friend, OpenAmount } from '../types';
import { chf } from '../utils/format';
import { getOpenBalance, sumPayables, sumReceivables } from '../utils/openAmounts';

export default function OpenAmountsScreen({
  openAmounts,
  friends,
  onMarkPaid,
  compact = false
}: {
  openAmounts: OpenAmount[];
  friends: Friend[];
  onMarkPaid?: (id: string) => void;
  compact?: boolean;
}) {
  const friendName = (id: string) => friends.find(friend => friend.id === id)?.name ?? 'Unbekannt';
  const confirmMarkPaid = (id: string) => {
    Alert.alert(
      'Als bezahlt markieren?',
      'Möchtest du diesen offenen Betrag wirklich als bezahlt markieren?',
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Bezahlt', onPress: () => onMarkPaid?.(id) }
      ]
    );
  };

  const openItems = openAmounts.filter(item => item.status === 'open');
  const receivable = sumReceivables(openItems);
  const payable = sumPayables(openItems);
  const balance = getOpenBalance(openItems);
  const receivables = openItems.filter(item => item.direction === 'receivable');
  const payables = openItems.filter(item => item.direction === 'payable');

  return (
    <View style={styles.stack}>
      {compact ? (
        <Text style={styles.inlineTitle}>Offene Beträge</Text>
      ) : (
        <Header title="Offene Beträge" subtitle="Aktuelle Schulden und Forderungen" />
      )}
      <View style={styles.saldoCard}>
        <Text style={styles.saldoLabel}>Saldo</Text>
        <Text style={styles.saldoAmount}>{balance >= 0 ? '+' : '-'} {chf(Math.abs(balance))}</Text>
        <View style={styles.saldoRow}>
          <View style={styles.saldoCol}>
            <Text style={styles.saldoColLabel}>Du bekommst</Text>
            <Text style={styles.saldoColValue}>+ {chf(receivable)}</Text>
          </View>
          <View style={styles.saldoCol}>
            <Text style={styles.saldoColLabel}>Du schuldest</Text>
            <Text style={styles.saldoColValue}>- {chf(payable)}</Text>
          </View>
        </View>
      </View>
      {openItems.length === 0 ? (
        <AppCard>
          <Text style={styles.emptyTitle}>Keine offenen Beträge</Text>
          <Text style={styles.emptyText}>Aktuell ist alles beglichen. Niemand schuldet dir etwas und du schuldest niemandem etwas.</Text>
        </AppCard>
      ) : (
        <View style={styles.columns}>
          <AppCard style={styles.column}>
            <Text style={styles.cardTitle}>Du bekommst</Text>
            <View style={styles.itemList}>
              {receivables.length === 0
                ? <Text style={styles.sectionEmpty}>Keine offenen Forderungen</Text>
                : receivables.map(item => <OpenAmountItem key={item.id} item={item} friendName={friendName(item.friendId)} onMarkPaid={onMarkPaid ? () => confirmMarkPaid(item.id) : undefined} />)}
            </View>
          </AppCard>
          <AppCard style={styles.column}>
            <Text style={styles.cardTitle}>Du schuldest</Text>
            <View style={styles.itemList}>
              {payables.length === 0
                ? <Text style={styles.sectionEmpty}>Keine offenen Schulden</Text>
                : payables.map(item => <OpenAmountItem key={item.id} item={item} friendName={friendName(item.friendId)} onMarkPaid={onMarkPaid ? () => confirmMarkPaid(item.id) : undefined} />)}
            </View>
          </AppCard>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 18 },
  inlineTitle: { color: colors.navy, fontSize: 19, fontWeight: '900' },
  cardTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  saldoCard: {
    backgroundColor: colors.green,
    borderRadius: radii.lg,
    padding: 22
  },
  saldoLabel: { color: '#E4F5EC', fontWeight: '700' },
  saldoAmount: { color: 'white', fontSize: 34, fontWeight: '300', marginTop: 4 },
  saldoRow: { flexDirection: 'row', gap: 12, marginTop: 18, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.25)', paddingTop: 16 },
  saldoCol: { flex: 1 },
  saldoColLabel: { color: '#E4F5EC', fontWeight: '700', marginBottom: 4 },
  saldoColValue: { color: 'white', fontSize: 18, fontWeight: '900' },
  columns: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  column: { flexGrow: 1, flexBasis: 280 },
  itemList: { gap: 10 },
  emptyTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  emptyText: { color: colors.muted, fontWeight: '600', lineHeight: 20 },
  sectionEmpty: { color: colors.muted, fontWeight: '600', paddingVertical: 8 }
});
