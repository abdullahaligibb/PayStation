import { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import { Friend, OpenAmount } from '../types';
import { colors, radii } from '../theme';
import { chf } from '../utils/format';

export default function QRPayScreen({ openAmounts, friends }: { openAmounts: OpenAmount[]; friends: Friend[] }) {
  const receivables = useMemo(
    () => openAmounts.filter(item => item.status === 'open' && item.direction === 'receivable'),
    [openAmounts]
  );
  const [selectedId, setSelectedId] = useState<string | null>(receivables[0]?.id ?? null);
  const selectedOpenAmount = receivables.find(item => item.id === selectedId) ?? null;
  const friendName = (id: string) => friends.find(friend => friend.id === id)?.name ?? 'Unbekannt';

  return (
    <View style={styles.stack}>
      <Header title="QR-Pay" subtitle="Zahlung fuer offene Forderungen vorbereiten" />
      <AppCard>
        <Text style={styles.sectionTitle}>Zahlungsbasis</Text>
        <Text style={styles.sectionCopy}>Waehle einen offenen Betrag aus, damit QR-Pay die passende Forderung vorbereiten kann.</Text>
        {receivables.length ? (
          <View style={styles.optionList}>
            {receivables.map(item => {
              const selected = item.id === selectedOpenAmount?.id;
              return (
                <TouchableOpacity key={item.id} activeOpacity={0.9} style={[styles.optionCard, selected && styles.optionCardActive]} onPress={() => setSelectedId(item.id)}>
                  <View style={styles.optionHeader}>
                    <Text style={[styles.optionName, selected && styles.optionNameActive]}>{friendName(item.friendId)}</Text>
                    <Text style={[styles.optionAmount, selected && styles.optionAmountActive]}>{chf(item.amount)}</Text>
                  </View>
                  <Text style={[styles.optionReason, selected && styles.optionReasonActive]}>{item.reason}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aktuell gibt es keine offenen Forderungen, die sich fuer QR-Pay vorbereiten lassen.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Ausgewaehlter Betrag</Text>
        {selectedOpenAmount ? (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Empfaenger</Text>
            <Text style={styles.summaryValue}>{friendName(selectedOpenAmount.friendId)}</Text>
            <Text style={styles.summaryLabel}>Grund</Text>
            <Text style={styles.summaryValue}>{selectedOpenAmount.reason}</Text>
            <Text style={styles.summaryLabel}>Betrag</Text>
            <Text style={styles.summaryAmount}>{chf(selectedOpenAmount.amount)}</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>Waehle oben eine Forderung aus, um die QR-Zahlung vorzubereiten.</Text>
        )}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 16
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900'
  },
  sectionCopy: {
    color: colors.textSoft,
    lineHeight: 20
  },
  optionList: {
    gap: 12
  },
  optionCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 16,
    backgroundColor: colors.white,
    gap: 6
  },
  optionCardActive: {
    borderColor: colors.teal,
    backgroundColor: colors.aqua
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12
  },
  optionName: {
    color: colors.text,
    fontWeight: '900'
  },
  optionNameActive: {
    color: colors.navy
  },
  optionAmount: {
    color: colors.green,
    fontWeight: '900'
  },
  optionAmountActive: {
    color: colors.navy
  },
  optionReason: {
    color: colors.textSoft,
    lineHeight: 20
  },
  optionReasonActive: {
    color: colors.navy
  },
  summaryCard: {
    backgroundColor: colors.cardMuted,
    borderRadius: radii.md,
    padding: 16,
    gap: 6
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700'
  },
  summaryValue: {
    color: colors.text,
    fontWeight: '800'
  },
  summaryAmount: {
    color: colors.green,
    fontSize: 28,
    fontWeight: '900',
    marginTop: 4
  },
  emptyText: {
    color: colors.textSoft,
    lineHeight: 20
  }
});
