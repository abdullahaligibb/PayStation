import { StyleSheet, Text, View } from 'react-native';
import AppCard from '../components/AppCard';
import AmountCard from '../components/AmountCard';
import CategoryProgressBar from '../components/CategoryProgressBar';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import OpenAmountsScreen from './OpenAmountsScreen';
import { AppData, BudgetSummary, ScreenKey } from '../types';
import { colors, radii } from '../theme';
import { getCategoryExpenseProgress, getMonthlyBudgetSnapshot, getSuggestedSavingsGoal } from '../utils/calculations';
import { chf, monthYearLabel } from '../utils/format';

export default function BudgetScreen({
  data,
  summary,
  navigate,
  onMarkOpenAmountPaid
}: {
  data: AppData;
  summary: BudgetSummary;
  navigate: (screen: ScreenKey) => void;
  onMarkOpenAmountPaid: (id: string) => void;
}) {
  const monthly = getMonthlyBudgetSnapshot(data.transactions);
  const categoryProgress = getCategoryExpenseProgress(data.transactions);
  const savingsGoal = getSuggestedSavingsGoal(summary, monthly);

  return (
    <View style={styles.stack}>
      <Header title="Budgetübersicht" subtitle={monthYearLabel()} />
      <AmountCard
        label="Verfügbares Budget"
        amount={summary.available}
        stats={[
          { label: 'Einnahmen', value: monthly.income, tone: 'positive' },
          { label: 'Ausgaben', value: -monthly.expenses, tone: 'negative' },
          { label: 'Offen', value: summary.openBalance, tone: summary.openBalance >= 0 ? 'positive' : 'negative' }
        ]}
      />
      <AppCard>
        <Text style={styles.sectionTitle}>Dieser Monat</Text>
        <View style={styles.monthlyRow}>
          <View style={[styles.monthlyCard, styles.monthlyIncome]}>
            <Text style={styles.monthlyLabel}>Einnahmen</Text>
            <Text style={[styles.monthlyValue, styles.incomeValue]}>{chf(monthly.income)}</Text>
          </View>
          <View style={[styles.monthlyCard, styles.monthlyExpense]}>
            <Text style={styles.monthlyLabel}>Ausgaben</Text>
            <Text style={[styles.monthlyValue, styles.expenseValue]}>{chf(monthly.expenses)}</Text>
          </View>
        </View>
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Ausgaben nach Kategorien</Text>
        {categoryProgress.length ? (
          <View style={styles.progressList}>
            {categoryProgress.slice(0, 4).map(item => (
              <CategoryProgressBar
                key={item.label}
                label={item.label}
                amount={item.amount}
                total={monthly.expenses || 1}
                helper={`${item.transactionCount} Buchung${item.transactionCount === 1 ? '' : 'en'}`}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Noch keine Ausgaben im aktuellen Monat</Text>
            <Text style={styles.emptyCopy}>Sobald du Transaktionen erfasst, erscheinen hier deine stärksten Kategorien.</Text>
            <PrimaryButton onPress={() => navigate('capture')}>Erste Ausgabe erfassen</PrimaryButton>
          </View>
        )}
      </AppCard>
      <View style={styles.embeddedSection}>
        <OpenAmountsScreen openAmounts={data.openAmounts} friends={data.friends} onMarkPaid={onMarkOpenAmountPaid} compact />
      </View>
      <View style={styles.bottomRow}>
        <AppCard style={styles.flexCard}>
          <Text style={styles.sectionTitle}>Monatsstatus</Text>
          <View style={styles.snapshotRow}>
            <Snapshot label="Saldo" value={monthly.balance} positive={monthly.balance >= 0} />
            <Snapshot label="Buchungen" value={monthly.transactionCount} />
            <Snapshot label="Kategorien" value={monthly.categoryCount} />
          </View>
        </AppCard>
        <AppCard style={styles.flexCard}>
          <Text style={styles.sectionTitle}>Sparziel</Text>
          <Text style={styles.goalTitle}>{savingsGoal.title}</Text>
          <Text style={styles.goalAmount}>{chf(savingsGoal.savedAmount)}</Text>
          <Text style={styles.goalCopy}>von {chf(savingsGoal.targetAmount)} bereits verfügbar</Text>
          <View style={styles.goalTrack}>
            <View style={[styles.goalFill, { width: `${Math.max(8, savingsGoal.progress * 100)}%` }]} />
          </View>
          <View style={styles.goalMetaRow}>
            <View style={styles.goalMetaCard}>
              <Text style={styles.goalMetaLabel}>Noch offen</Text>
              <Text style={styles.goalMetaValue}>{chf(savingsGoal.remainingAmount)}</Text>
            </View>
            <View style={styles.goalMetaCard}>
              <Text style={styles.goalMetaLabel}>Monatlich möglich</Text>
              <Text style={styles.goalMetaValue}>{chf(savingsGoal.monthlyContribution)}</Text>
            </View>
          </View>
        </AppCard>
      </View>
    </View>
  );
}

function Snapshot({ label, value, positive }: { label: string; value: number; positive?: boolean }) {
  return (
    <View style={styles.snapshotCard}>
      <Text style={styles.snapshotLabel}>{label}</Text>
      <Text style={[styles.snapshotValue, positive === undefined ? null : positive ? styles.incomeValue : styles.expenseValue]}>
        {typeof value === 'number' && Math.abs(value) > 999 ? chf(Math.abs(value)) : String(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 18 },
  sectionTitle: { color: colors.navy, fontSize: 19, fontWeight: '900' },
  monthlyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  monthlyCard: {
    flexGrow: 1,
    flexBasis: 180,
    borderRadius: radii.lg,
    padding: 18,
    gap: 8
  },
  monthlyIncome: { backgroundColor: colors.greenSoft },
  monthlyExpense: { backgroundColor: colors.orangeSoft },
  monthlyLabel: { color: colors.textSoft, fontWeight: '700' },
  monthlyValue: { fontSize: 30, fontWeight: '900' },
  incomeValue: { color: colors.green },
  expenseValue: { color: colors.orange },
  progressList: { gap: 16 },
  emptyState: { gap: 12 },
  emptyTitle: { color: colors.text, fontWeight: '800' },
  emptyCopy: { color: colors.textSoft, lineHeight: 20 },
  embeddedSection: { marginTop: -2 },
  bottomRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  flexCard: { flexGrow: 1, flexBasis: 280 },
  snapshotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  snapshotCard: {
    flexGrow: 1,
    flexBasis: 120,
    backgroundColor: colors.cardMuted,
    borderRadius: radii.md,
    padding: 14,
    gap: 6
  },
  snapshotLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  snapshotValue: { color: colors.navy, fontSize: 22, fontWeight: '900' },
  goalTitle: { color: colors.textSoft, fontWeight: '700' },
  goalAmount: { color: colors.green, fontSize: 32, fontWeight: '900' },
  goalCopy: { color: colors.textSoft, lineHeight: 20 },
  goalTrack: {
    height: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.greenSoft,
    overflow: 'hidden'
  },
  goalFill: {
    height: '100%',
    backgroundColor: colors.green,
    borderRadius: radii.pill
  },
  goalMetaRow: { flexDirection: 'row', gap: 12, marginTop: 6 },
  goalMetaCard: {
    flex: 1,
    backgroundColor: colors.cardMuted,
    borderRadius: radii.md,
    padding: 14,
    gap: 4
  },
  goalMetaLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  goalMetaValue: { color: colors.navy, fontWeight: '900' }
});
