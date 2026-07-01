import { StyleSheet, Text, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import OpenAmountItem from '../components/OpenAmountItem';
import { Friend, OpenAmount } from '../types';
import { colors } from '../theme';
import { chf } from '../utils/format';
import { sumPayables, sumReceivables } from '../utils/openAmounts';

export default function OpenAmountsScreen({ openAmounts, friends }: { openAmounts: OpenAmount[]; friends: Friend[] }) {
  const friendName = (id: string) => friends.find(friend => friend.id === id)?.name ?? 'Unbekannt';
  const receivable = sumReceivables(openAmounts);
  const payable = sumPayables(openAmounts);
  return (
    <View style={styles.stack}>
      <Header title="Offene Beträge" subtitle="Aktuelle Schulden & Forderungen" />
      <AppCard>
        <Text style={styles.summaryLabel}>Du bekommst</Text>
        <Text style={styles.summaryReceivable}>+ {chf(receivable)}</Text>
      </AppCard>
      <AppCard>
        <Text style={styles.summaryLabel}>Du schuldest</Text>
        <Text style={styles.summaryPayable}>- {chf(payable)}</Text>
      </AppCard>
      <AppCard>
        <Text style={styles.cardTitle}>Übersicht</Text>
        {openAmounts.map(item => <OpenAmountItem key={item.id} item={item} friendName={friendName(item.friendId)} />)}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  cardTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  summaryLabel: { color: colors.muted, fontWeight: '700' },
  summaryReceivable: { color: colors.green, fontSize: 26, fontWeight: '900', marginTop: 4 },
  summaryPayable: { color: colors.orange, fontSize: 26, fontWeight: '900', marginTop: 4 }
});
