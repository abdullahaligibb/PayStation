import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii } from '../theme';
import { chf } from '../utils/format';

type CardTone = 'neutral' | 'positive' | 'negative';

type AmountCardStat = {
  label: string;
  value: number;
  tone?: CardTone;
};

export default function AmountCard({
  label,
  amount,
  tone = 'neutral',
  stats,
  detailLabel,
  detailValue,
  detailTone = 'neutral'
}: {
  label: string;
  amount: number;
  tone?: CardTone;
  stats?: AmountCardStat[];
  detailLabel?: string;
  detailValue?: number;
  detailTone?: CardTone;
}) {
  const amountColor = tone === 'positive' ? colors.green : tone === 'negative' ? colors.orange : 'white';
  const detailColor = detailTone === 'positive' ? '#D7F8E8' : detailTone === 'negative' ? '#FDE1CF' : 'white';
  const statColor = (cardTone: CardTone = 'neutral') => (
    cardTone === 'positive' ? '#D7F8E8' : cardTone === 'negative' ? '#FDE1CF' : colors.white
  );
  const signedDetail = detailValue === undefined
    ? null
    : `${detailValue > 0 ? '+ ' : detailValue < 0 ? '- ' : ''}${chf(Math.abs(detailValue))}`;

  return (
    <LinearGradient colors={gradients.hero} style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.amount, { color: amountColor }]}>{chf(amount)}</Text>
      {stats?.length ? (
        <View style={styles.statsRow}>
          {stats.map(item => (
            <View key={item.label} style={styles.statItem}>
              <Text style={styles.statLabel}>{item.label}</Text>
              <Text style={[styles.statValue, { color: statColor(item.tone) }]}>
                {item.value > 0 ? '+ ' : item.value < 0 ? '- ' : ''}
                {chf(Math.abs(item.value))}
              </Text>
            </View>
          ))}
        </View>
      ) : signedDetail ? (
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{detailLabel ?? 'Offen'}</Text>
          <Text style={[styles.detailValue, { color: detailColor }]}>{signedDetail}</Text>
        </View>
      ) : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.lg, padding: 20, minHeight: 164, justifyContent: 'center' },
  label: { color: '#E8F7FB', fontWeight: '700', marginBottom: 8 },
  amount: { fontSize: 34, fontWeight: '300' },
  statsRow: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
    flexDirection: 'row',
    gap: 18
  },
  statItem: {
    flex: 1,
    gap: 3
  },
  statLabel: {
    color: '#D7EDF3',
    fontSize: 12,
    fontWeight: '700'
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800'
  },
  detailRow: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  detailLabel: { color: '#D7EDF3', fontWeight: '700' },
  detailValue: { fontSize: 15, fontWeight: '900' }
});
