import { StyleSheet, Text, View } from 'react-native';
import AmountCard from '../components/AmountCard';
import AppCard from '../components/AppCard';
import FeatureButton from '../components/FeatureButton';
import Header from '../components/Header';
import TransactionItem from '../components/TransactionItem';
import { AppData, BudgetSummary, ScreenKey } from '../types';
import { colors } from '../theme';
import { germanDate } from '../utils/format';

export default function HomeScreen({ data, summary, navigate }: { data: AppData; summary: BudgetSummary; navigate: (screen: ScreenKey) => void }) {
  return (
    <View style={styles.stack}>
      <Header title={`Hallo, ${data.user.name}`} subtitle={germanDate()} />
      <AmountCard label="Verfügbares Budget" amount={summary.available} tone={summary.available >= 0 ? 'positive' : 'negative'} />
      <View style={styles.grid}>
        <AmountCard label="Einnahmen" amount={summary.income} tone="positive" />
        <AmountCard label="Ausgaben" amount={summary.expenses} tone="negative" />
      </View>
      <FeatureButton title="Transaktion erfassen" onPress={() => navigate('capture')} />
      <AppCard>
        <Text style={styles.cardTitle}>Letzte Transaktionen</Text>
        {data.transactions.map(item => <TransactionItem key={item.id} item={item} />)}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cardTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 }
});
