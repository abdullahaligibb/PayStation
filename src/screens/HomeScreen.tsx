import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AmountCard from '../components/AmountCard';
import AppCard from '../components/AppCard';
import FeatureButton from '../components/FeatureButton';
import Header from '../components/Header';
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
  return (
    <View style={styles.stack}>
      <Header title={`Hallo, ${data.user.name}`} subtitle={germanDate()} />
      <AmountCard
        label="Verfuegbares Budget"
        amount={summary.available}
        tone={summary.available >= 0 ? 'positive' : 'negative'}
        detailLabel="Offen"
        detailValue={summary.openBalance}
        detailTone={summary.openBalance >= 0 ? 'positive' : 'negative'}
      />
      <View style={styles.grid}>
        <AmountCard label="Einnahmen" amount={summary.income} tone="positive" />
        <AmountCard label="Ausgaben" amount={summary.expenses} tone="negative" />
      </View>
      <AppCard>
        <Text style={styles.cardTitle}>Schnellaktionen</Text>
        <View style={styles.actionGrid}>
          <QuickActionButton
            title="Einnahme"
            subtitle="Direkt als Plus erfassen"
            onPress={() => startCapture({ type: 'income', category: 'Einnahme', description: 'Neue Einnahme' })}
            tone="positive"
          />
          <QuickActionButton
            title="Ausgabe"
            subtitle="Sofort als Minus erfassen"
            onPress={() => startCapture({ type: 'expense', category: 'Alltag', description: 'Neue Ausgabe' })}
            tone="negative"
          />
          <QuickActionButton
            title="Offen"
            subtitle="Schulden und Forderungen pruefen"
            onPress={() => navigate('open')}
            tone="neutral"
          />
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.cardTitle}>Special Features</Text>
        <View style={styles.featureGrid}>
          <FeatureButton title="Offene Betraege" subtitle="Forderungen und Schulden im Blick behalten" badge="Live" onPress={() => navigate('open')} />
          <FeatureButton title="QR-Pay" subtitle="Offene Forderungen fuer eine Zahlung vorbereiten" badge="Neu" onPress={() => navigate('qr')} />
          <FeatureButton title="GruppenSplit" subtitle="Gemeinsame Ausgaben sauber vorbereiten" badge="Bald" disabled onPress={() => {}} />
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.cardTitle}>Letzte Transaktionen</Text>
        {data.transactions.map(item => <TransactionItem key={item.id} item={item} />)}
      </AppCard>
    </View>
  );
}

function QuickActionButton({
  title,
  subtitle,
  tone,
  onPress
}: {
  title: string;
  subtitle: string;
  tone: 'positive' | 'negative' | 'neutral';
  onPress: () => void;
}) {
  const toneStyle = tone === 'positive' ? styles.quickPositive : tone === 'negative' ? styles.quickNegative : styles.quickNeutral;

  return (
    <TouchableOpacity activeOpacity={0.88} style={[styles.quickActionButton, toneStyle]} onPress={onPress}>
      <Text style={styles.quickActionTitle}>{title}</Text>
      <Text style={styles.quickActionSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cardTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickActionButton: {
    flexGrow: 1,
    flexBasis: 150,
    minHeight: 110,
    borderRadius: radii.md,
    padding: 16,
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1
  },
  quickPositive: { backgroundColor: colors.greenSoft, borderColor: '#BDE4CF' },
  quickNegative: { backgroundColor: colors.orangeSoft, borderColor: '#F4C7AA' },
  quickNeutral: { backgroundColor: colors.cardMuted, borderColor: colors.border },
  quickActionTitle: { color: colors.navy, fontWeight: '900', fontSize: 16 },
  quickActionSubtitle: { color: colors.textSoft, fontWeight: '600', lineHeight: 19 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }
});
