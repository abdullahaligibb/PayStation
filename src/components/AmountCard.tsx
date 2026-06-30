import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';
import { chf } from '../utils/format';

export default function AmountCard({ label, amount, tone = 'neutral' }: { label: string; amount: number; tone?: 'neutral' | 'positive' | 'negative' }) {
  const amountColor = tone === 'positive' ? colors.green : tone === 'negative' ? colors.orange : 'white';
  return (
    <LinearGradient colors={[colors.blue, colors.teal]} style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.amount, { color: amountColor }]}>{chf(amount)}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 8, padding: 18, minHeight: 104, justifyContent: 'center' },
  label: { color: '#E8F7FB', fontWeight: '700', marginBottom: 8 },
  amount: { fontSize: 30, fontWeight: '900' }
});
