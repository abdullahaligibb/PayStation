import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppCard from '../components/AppCard';
import CategoryProgressBar from '../components/CategoryProgressBar';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { AppData, BudgetSummary, ScreenKey } from '../types';
import { colors, gradients, radii } from '../theme';
import { getCategoryExpenseProgress, getMonthlyBudgetSnapshot, getSuggestedSavingsGoal } from '../utils/calculations';
import { chf, monthYearLabel } from '../utils/format';

export default function BudgetScreen({
  data,
  summary,
  navigate
}: {
  data: AppData;
  summary: BudgetSummary;
  navigate: (screen: ScreenKey) => void;
}) {
  const monthly = getMonthlyBudgetSnapshot(data.transactions);
  const categoryProgress = getCategoryExpenseProgress(data.transactions);
  const savingsGoal = getSuggestedSavingsGoal(summary, monthly);

  return (
    <View style={styles.stack}>
      <Header title="Budget" subtitle={monthYearLabel()} />
      <LinearGradient colors={gradients.hero} style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>Monatsstatus</Text>
        <Text style={styles.heroAmount}>{monthly.balance >= 0 ? '+' : '-'} {chf(Math.abs(monthly.balance))}</Text>
        <Text style={styles.heroCopy}>Saldo aus Einnahmen und Ausgaben im aktuellen Monat.</Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Verfügbar gesamt</Text>
            <Text style={styles.heroStatValue}>{chf(summary.available)}</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Offen</Text>
            <Text style={styles.heroStatValue}>{summary.openBalance >= 0 ? '+' : '-'} {chf(Math.abs(summary.openBalance))}</Text>
          </View>
        </View>
      </LinearGradient>
      <View style={styles.cardRow}>
        <AppCard style={styles.statCard}>
          <Text style={styles.cardEyebrow}>Monatseinnahmen</Text>
          <Text style={styles.positiveValue}>{chf(monthly.income)}</Text>
          <Text style={styles.cardMeta}>{monthly.transactionCount} Buchungen im Fokus</Text>
        </AppCard>
        <AppCard style={styles.statCard}>
          <Text style={styles.cardEyebrow}>Monatsausgaben</Text>
          <Text style={styles.negativeValue}>{chf(monthly.expenses)}</Text>
          <Text style={styles.cardMeta}>{monthly.categoryCount} Kategorien aktiv</Text>
        </AppCard>
      </View>
      <AppCard>
        <Text style={styles.sectionTitle}>Kategorie-Fokus</Text>
        {categoryProgress.length ? (
          <View style={styles.progressList}>
            {categoryProgress.slice(0, 3).map(item => (
              <CategoryProgressBar
                key={item.label}
                label={item.label}
                amount={item.amount}
                total={monthly.expenses}
                helper={`${item.transactionCount} Ausgabe${item.transactionCount === 1 ? '' : 'n'}`}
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
      <View style={styles.cardRow}>
        <AppCard style={styles.categoryCard}>
          <Text style={styles.sectionTitle}>Ausgaben nach Kategorien</Text>
          {categoryProgress.length ? (
            <View style={styles.categoryList}>
              {categoryProgress.map(item => (
                <View key={item.label} style={styles.categoryRow}>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryLabel}>{item.label}</Text>
                    <Text style={styles.categoryMeta}>{item.transactionCount} Buchung{item.transactionCount === 1 ? '' : 'en'}</Text>
                  </View>
                  <View style={styles.categoryValues}>
                    <Text style={styles.categoryAmount}>{chf(item.amount)}</Text>
                    <Text style={styles.categoryShare}>{Math.round(item.percentage * 100)}%</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyCopy}>Noch keine Kategorien vorhanden.</Text>
          )}
        </AppCard>
        <AppCard style={styles.categoryCard}>
          <Text style={styles.sectionTitle}>Sparziel</Text>
          <View style={styles.savingsCard}>
            <Text style={styles.savingsEyebrow}>{savingsGoal.title}</Text>
            <Text style={styles.savingsAmount}>{chf(savingsGoal.savedAmount)}</Text>
            <Text style={styles.savingsCopy}>vom Ziel {chf(savingsGoal.targetAmount)} bereits verfügbar</Text>
            <View style={styles.savingsTrack}>
              <View style={[styles.savingsFill, { width: `${savingsGoal.progress * 100}%` }]} />
            </View>
            <View style={styles.savingsStats}>
              <View style={styles.savingsStat}>
                <Text style={styles.savingsLabel}>Noch offen</Text>
                <Text style={styles.savingsValue}>{chf(savingsGoal.remainingAmount)}</Text>
              </View>
              <View style={styles.savingsStat}>
                <Text style={styles.savingsLabel}>Monatlich möglich</Text>
                <Text style={styles.savingsValue}>{chf(savingsGoal.monthlyContribution)}</Text>
              </View>
            </View>
          </View>
        </AppCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 16
  },
  heroCard: {
    borderRadius: radii.lg,
    padding: 22,
    gap: 8
  },
  heroEyebrow: {
    color: '#D7EDF3',
    fontWeight: '700'
  },
  heroAmount: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '900'
  },
  heroCopy: {
    color: '#E8F7FB',
    fontWeight: '600',
    lineHeight: 20
  },
  heroStats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10
  },
  heroStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radii.md,
    padding: 14,
    gap: 4
  },
  heroStatLabel: {
    color: '#D7EDF3',
    fontSize: 12,
    fontWeight: '700'
  },
  heroStatValue: {
    color: colors.white,
    fontWeight: '900'
  },
  cardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  statCard: {
    flexGrow: 1,
    flexBasis: 220
  },
  categoryCard: {
    flexGrow: 1,
    flexBasis: 280
  },
  cardEyebrow: {
    color: colors.textSoft,
    fontWeight: '700'
  },
  positiveValue: {
    color: colors.green,
    fontSize: 28,
    fontWeight: '900'
  },
  negativeValue: {
    color: colors.orange,
    fontSize: 28,
    fontWeight: '900'
  },
  cardMeta: {
    color: colors.muted,
    fontWeight: '700'
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900'
  },
  progressList: {
    gap: 16
  },
  categoryList: {
    gap: 14
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  categoryInfo: {
    flex: 1,
    gap: 2
  },
  categoryLabel: {
    color: colors.text,
    fontWeight: '800'
  },
  categoryMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700'
  },
  categoryValues: {
    alignItems: 'flex-end',
    gap: 2
  },
  categoryAmount: {
    color: colors.navy,
    fontWeight: '900'
  },
  categoryShare: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: '800'
  },
  savingsCard: {
    gap: 10
  },
  savingsEyebrow: {
    color: colors.textSoft,
    fontWeight: '700'
  },
  savingsAmount: {
    color: colors.green,
    fontSize: 30,
    fontWeight: '900'
  },
  savingsCopy: {
    color: colors.textSoft,
    lineHeight: 20
  },
  savingsTrack: {
    height: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.greenSoft,
    overflow: 'hidden'
  },
  savingsFill: {
    height: '100%',
    backgroundColor: colors.green,
    borderRadius: radii.pill
  },
  savingsStats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4
  },
  savingsStat: {
    flex: 1,
    backgroundColor: colors.cardMuted,
    borderRadius: radii.md,
    padding: 14,
    gap: 4
  },
  savingsLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700'
  },
  savingsValue: {
    color: colors.navy,
    fontWeight: '900'
  },
  emptyState: {
    gap: 12
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: '800'
  },
  emptyCopy: {
    color: colors.textSoft,
    lineHeight: 20
  }
});
