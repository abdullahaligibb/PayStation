import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { Friend, OpenAmount } from '../types';
import { colors, radii } from '../theme';
import { chf } from '../utils/format';

const qrPattern = [
  '111111001001111111',
  '100001101101100001',
  '101101001001101101',
  '101101111101101101',
  '101101001001101101',
  '100001101101100001',
  '111111101001111111',
  '000000010100000000',
  '101011110111100101',
  '010110001100011010',
  '111001110011001111',
  '000110010100110000',
  '111111001101111111',
  '100001111000100001',
  '101101001111101101',
  '101101110001101101',
  '101101011100101101',
  '100001100011100001',
  '111111001101111111'
];

export default function QRPayScreen({ openAmounts, friends }: { openAmounts: OpenAmount[]; friends: Friend[] }) {
  const receivables = useMemo(
    () => openAmounts.filter(item => item.status === 'open' && item.direction === 'receivable'),
    [openAmounts]
  );
  const [selectedId, setSelectedId] = useState<string | null>(receivables[0]?.id ?? null);
  const [feedback, setFeedback] = useState('');
  const selectedOpenAmount = receivables.find(item => item.id === selectedId) ?? null;
  const friendName = (id: string) => friends.find(friend => friend.id === id)?.name ?? 'Unbekannt';

  const paymentLink = selectedOpenAmount
    ? buildPaymentLink({
        amount: selectedOpenAmount.amount,
        friendName: friendName(selectedOpenAmount.friendId),
        reason: selectedOpenAmount.reason
      })
    : '';

  const copyLink = async () => {
    if (!paymentLink) {
      return;
    }

    await Clipboard.setStringAsync(paymentLink);
    setFeedback('Zahlungslink kopiert.');
  };

  const shareLink = async () => {
    if (!paymentLink) {
      return;
    }

    await Share.share({
      message: `PayStation QR-Pay für ${friendName(selectedOpenAmount!.friendId)}: ${paymentLink}`
    });
    setFeedback('Teilen geöffnet.');
  };

  return (
    <View style={styles.stack}>
      <Header title="QR-Pay" subtitle="Zahlung für offene Forderungen vorbereiten" />
      <AppCard>
        <Text style={styles.sectionTitle}>Zahlungsbasis</Text>
        <Text style={styles.sectionCopy}>Wähle einen offenen Betrag aus, damit QR-Pay die passende Forderung vorbereiten kann.</Text>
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
          <Text style={styles.emptyText}>Aktuell gibt es keine offenen Forderungen, die sich für QR-Pay vorbereiten lassen.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>QR-Code Platzhalter</Text>
        {selectedOpenAmount ? (
          <View style={styles.previewWrap}>
            <View style={styles.qrShell}>
              <View style={styles.qrGrid}>
                {qrPattern.flatMap((row, rowIndex) =>
                  row.split('').map((cell, cellIndex) => (
                    <View
                      key={`${rowIndex}-${cellIndex}`}
                      style={[styles.qrCell, cell === '1' ? styles.qrCellDark : styles.qrCellLight]}
                    />
                  ))
                )}
              </View>
            </View>
            <Text style={styles.previewTitle}>{friendName(selectedOpenAmount.friendId)}</Text>
            <Text style={styles.previewAmount}>{chf(selectedOpenAmount.amount)}</Text>
            <Text style={styles.previewCopy}>{selectedOpenAmount.reason}</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>Wähle oben eine Forderung aus, damit der QR-Platzhalter angezeigt werden kann.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>Zahlungslink</Text>
        {selectedOpenAmount ? (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Empfänger</Text>
              <Text style={styles.summaryValue}>{friendName(selectedOpenAmount.friendId)}</Text>
              <Text style={styles.summaryLabel}>Link</Text>
              <Text style={styles.linkText}>{paymentLink}</Text>
            </View>
            {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
            <View style={styles.actionRow}>
              <PrimaryButton onPress={copyLink}>Link kopieren</PrimaryButton>
              <PrimaryButton onPress={shareLink} variant="secondary">Teilen</PrimaryButton>
            </View>
          </>
        ) : (
          <Text style={styles.emptyText}>Wähle oben eine Forderung aus, um Link und Aktionen zu aktivieren.</Text>
        )}
      </AppCard>
    </View>
  );
}

function buildPaymentLink({ amount, friendName, reason }: { amount: number; friendName: string; reason: string }) {
  const params = new URLSearchParams({
    amount: amount.toFixed(2),
    contact: friendName,
    reason
  });

  return `https://paystation.local/pay?${params.toString()}`;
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
  previewWrap: {
    alignItems: 'center',
    gap: 10
  },
  qrShell: {
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border
  },
  qrGrid: {
    width: 228,
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  qrCell: {
    width: 12,
    height: 12
  },
  qrCellDark: {
    backgroundColor: colors.navyDeep
  },
  qrCellLight: {
    backgroundColor: colors.white
  },
  previewTitle: {
    color: colors.navy,
    fontWeight: '900',
    fontSize: 18
  },
  previewAmount: {
    color: colors.green,
    fontWeight: '900',
    fontSize: 28
  },
  previewCopy: {
    color: colors.textSoft,
    lineHeight: 20,
    textAlign: 'center'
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
  linkText: {
    color: colors.navy,
    fontWeight: '700'
  },
  actionRow: {
    gap: 10
  },
  feedback: {
    color: colors.green,
    fontWeight: '700'
  },
  emptyText: {
    color: colors.textSoft,
    lineHeight: 20
  }
});
