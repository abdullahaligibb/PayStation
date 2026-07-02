import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AmountCard from '../components/AmountCard';
import AppCard from '../components/AppCard';
import FeatureButton from '../components/FeatureButton';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import TransactionItem from '../components/TransactionItem';
import { AppData, BudgetSummary, CaptureDraft, ScreenKey } from '../types';
import { colors, radii } from '../theme';
import { germanDate } from '../utils/format';

export default function HomeScreen({
  data,
  summary,
  navigate,
  startCapture
}: {
  data: AppData;
  summary: BudgetSummary;
  navigate: (screen: ScreenKey) => void;
  startCapture: (draft: CaptureDraft) => void;
}) {
  const recentTransactions = data.transactions.slice(0, 4);

  return (
    <View style={styles.stack}>
      <Header title={`Hallo, ${data.user.name}`} subtitle={germanDate()} eyebrow="Willkommen zurück" />
      <AmountCard
        label="Verfügbares Budget"
        amount={summary.available}
        stats={[
          { label: 'Einnahmen', value: summary.income, tone: 'positive' },
          { label: 'Ausgaben', value: -summary.expenses, tone: 'negative' },
          { label: 'Offen', value: summary.openBalance, tone: summary.openBalance >= 0 ? 'positive' : 'negative' }
        ]}
      />
      <View style={styles.metricRow}>
        <MetricCard label="Einnahmen" amount={summary.income} tone="positive" />
        <MetricCard label="Ausgaben" amount={summary.expenses} tone="negative" />
        <MetricCard label="Offene Posten" amount={Math.abs(summary.openBalance)} tone={summary.openBalance >= 0 ? 'positive' : 'negative'} />
      </View>
      <View style={styles.actionRow}>
        <PrimaryButton onPress={() => startCapture({ type: 'expense', category: 'Alltag', description: 'Neue Ausgabe' })}>
          Transaktion erfassen
        </PrimaryButton>
        <PrimaryButton onPress={() => navigate('qr')} variant="tonal">
          Rechnung teilen
        </PrimaryButton>
      </View>
      <AppCard>
        <Text style={styles.sectionCaption}>Special Features</Text>
        <View style={styles.featureGrid}>
          <FeatureButton title="PayRadar" subtitle="Freunde in der Nähe und direkte Beträge" badge="Live" onPress={() => navigate('radar')} />
          <FeatureButton title="Freunde" subtitle="Kontakte verwalten und neue Personen erfassen" badge={`${data.friends.length}`} onPress={() => navigate('friends')} />
          <FeatureButton title="QR-Pay" subtitle="Forderung als Link oder QR vorbereiten" badge="Neu" onPress={() => navigate('qr')} />
        </View>
      </AppCard>
      <AppCard>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Letzte Transaktionen</Text>
          <TouchableOpacity onPress={() => navigate('budget')}>
            <Text style={styles.sectionLink}>Alle anzeigen</Text>
          </TouchableOpacity>
        </View>
        {recentTransactions.length ? (
          <View style={styles.transactionList}>
            {recentTransactions.map(item => <TransactionItem key={item.id} item={item} />)}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Noch keine Transaktionen vorhanden</Text>
            <Text style={styles.emptyCopy}>Starte mit deiner ersten Einnahme oder Ausgabe, damit die Übersicht mit Daten gefüllt wird.</Text>
            <PrimaryButton onPress={() => startCapture({ type: 'income', category: 'Einnahme', description: 'Neue Einnahme' })}>
              Erste Buchung erfassen
            </PrimaryButton>
          </View>
        )}
      </AppCard>
    </View>
  );
}

function MetricCard({ label, amount, tone }: { label: string; amount: number; tone: 'positive' | 'negative' }) {
  return (
    <View style={[styles.metricCard, tone === 'positive' ? styles.metricPositive : styles.metricNegative]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricAmount, tone === 'positive' ? styles.metricAmountPositive : styles.metricAmountNegative]}>
        {tone === 'negative' ? '-' : '+'} {amount} CHF
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 18 },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metricCard: {
    flexGrow: 1,
    flexBasis: 150,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1
  },
  metricPositive: {
    backgroundColor: colors.greenSoft,
    borderColor: '#D8EFDE'
  },
  metricNegative: {
    backgroundColor: colors.orangeSoft,
    borderColor: '#F8DFC9'
  },
  metricLabel: {
    color: colors.textSoft,
    fontWeight: '700',
    marginBottom: 8
  },
  metricAmount: {
    fontSize: 24,
    fontWeight: '900'
  },
  metricAmountPositive: {
    color: colors.green
  },
  metricAmountNegative: {
    color: colors.orange
  },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  sectionCaption: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8
  },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  sectionTitle: { color: colors.navy, fontSize: 19, fontWeight: '900' },
  sectionLink: { color: colors.teal, fontWeight: '800' },
  transactionList: { gap: 8 },
  emptyState: { gap: 12 },
  emptyTitle: { color: colors.text, fontWeight: '800' },
  emptyCopy: { color: colors.textSoft, lineHeight: 20 }
});
