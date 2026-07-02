import * as Clipboard from 'expo-clipboard';
import QRCode from 'qrcode';
import { useMemo, useState } from 'react';
import { Linking, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppCard from '../components/AppCard';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radii } from '../theme';
import { Friend, OpenAmount } from '../types';
import { chf } from '../utils/format';

export default function QRPayScreen({
  openAmounts,
  friends,
  userPhone
}: {
  openAmounts: OpenAmount[];
  friends: Friend[];
  userPhone: string;
}) {
  const receivables = useMemo(
    () => openAmounts.filter(item => item.status === 'open' && item.direction === 'receivable'),
    [openAmounts]
  );
  const [selectedId, setSelectedId] = useState<string | null>(receivables[0]?.id ?? null);
  const [feedback, setFeedback] = useState('');
  const selectedOpenAmount = receivables.find(item => item.id === selectedId) ?? null;
  const friendName = (id: string) => friends.find(friend => friend.id === id)?.name ?? 'Unbekannt';
  const normalizedPhone = normalizePhone(userPhone);

  const paymentLink = selectedOpenAmount
    ? buildTwintLink({
        amount: selectedOpenAmount.amount,
        recipientPhone: normalizedPhone,
        reason: selectedOpenAmount.reason
      })
    : '';
  const qrCells = useMemo(() => createQrCells(paymentLink), [paymentLink]);

  const copyLink = async () => {
    if (!paymentLink) return;

    await Clipboard.setStringAsync(paymentLink);
    setFeedback('TWINT-Link kopiert.');
  };

  const openTwint = async () => {
    if (!paymentLink) return;

    try {
      await Linking.openURL(paymentLink);
      setFeedback('TWINT wird geöffnet.');
    } catch {
      setFeedback('TWINT konnte nicht direkt geöffnet werden. Link wurde kopiert.');
      await Clipboard.setStringAsync(paymentLink);
    }
  };

  const shareLink = async () => {
    if (!paymentLink || !selectedOpenAmount) return;

    await Share.share({
      message: `TWINT-Zahlung an ${normalizedPhone} für ${friendName(selectedOpenAmount.friendId)}: ${paymentLink}`
    });
    setFeedback('Teilen geöffnet.');
  };

  return (
    <View style={styles.stack}>
      <Header title="QR-Pay" subtitle="TWINT-Link für offene Forderungen" />
      <AppCard>
        <Text style={styles.sectionTitle}>Offene Forderung wählen</Text>
        <Text style={styles.sectionCopy}>QR-Pay nutzt deine Telefonnummer aus dem Profil und erstellt daraus einen TWINT-Zahlungslink.</Text>
        {!normalizedPhone ? <Text style={styles.warningText}>Bitte speichere zuerst deine Telefonnummer im Profil.</Text> : null}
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
        <Text style={styles.sectionTitle}>TWINT QR-Code</Text>
        {selectedOpenAmount && normalizedPhone ? (
          <View style={styles.previewWrap}>
            <View style={styles.qrShell}>
              <View style={[styles.qrGrid, { width: qrCells.size * 7, height: qrCells.size * 7 }]}>
                {qrCells.cells.map((cell, index) => (
                  <View key={index} style={[styles.qrCell, cell ? styles.qrCellDark : styles.qrCellLight]} />
                ))}
              </View>
            </View>
            <Text style={styles.previewTitle}>{friendName(selectedOpenAmount.friendId)}</Text>
            <Text style={styles.previewAmount}>{chf(selectedOpenAmount.amount)}</Text>
            <Text style={styles.previewCopy}>{selectedOpenAmount.reason}</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>Wähle oben eine Forderung aus und hinterlege deine Telefonnummer im Profil.</Text>
        )}
      </AppCard>
      <AppCard>
        <Text style={styles.sectionTitle}>TWINT-Link</Text>
        {selectedOpenAmount && normalizedPhone ? (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Empfängernummer</Text>
              <Text style={styles.summaryValue}>{normalizedPhone}</Text>
              <Text style={styles.summaryLabel}>Link</Text>
              <Text style={styles.linkText}>{paymentLink}</Text>
            </View>
            {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
            <View style={styles.actionRow}>
              <PrimaryButton onPress={openTwint}>In TWINT öffnen</PrimaryButton>
              <PrimaryButton onPress={copyLink} variant="secondary">Link kopieren</PrimaryButton>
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

function buildTwintLink({ amount, recipientPhone, reason }: { amount: number; recipientPhone: string; reason: string }) {
  const params = new URLSearchParams({
    phone: recipientPhone,
    amount: amount.toFixed(2),
    message: reason
  });

  return `twint://payment?${params.toString()}`;
}

function normalizePhone(phone: string) {
  const trimmed = phone.trim();

  if (!trimmed) return '';

  if (trimmed.startsWith('+')) {
    return `+${trimmed.replace(/\D/g, '')}`;
  }

  return trimmed.replace(/\D/g, '');
}

function createQrCells(value: string) {
  if (!value) {
    return { size: 0, cells: [] as boolean[] };
  }

  const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
  return {
    size: qr.modules.size,
    cells: Array.from(qr.modules.data, cell => Boolean(cell))
  };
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
  warningText: {
    color: colors.orange,
    fontWeight: '800'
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
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  qrCell: {
    width: 7,
    height: 7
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
